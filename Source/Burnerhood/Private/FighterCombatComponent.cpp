#include "FighterCombatComponent.h"

#include "FighterCharacter.h"
#include "Engine/World.h"
#include "GameFramework/Character.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Net/UnrealNetwork.h"

UFighterCombatComponent::UFighterCombatComponent()
{
    SetIsReplicatedByDefault(true);
}

void UFighterCombatComponent::BeginPlay()
{
    Super::BeginPlay();
    if (GetOwner() && GetOwner()->HasAuthority())
    {
        Health = MaximumHealth;
        OnHealthChanged(Health, MaximumHealth);
    }
}

void UFighterCombatComponent::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps);
    DOREPLIFETIME(UFighterCombatComponent, Health);
    DOREPLIFETIME(UFighterCombatComponent, CombatState);
}

void UFighterCombatComponent::LightAttack()
{
    ServerStartAttack(false);
}

void UFighterCombatComponent::HeavyAttack()
{
    ServerStartAttack(true);
}

void UFighterCombatComponent::SetBlocking(bool bWantsToBlock)
{
    ServerSetBlocking(bWantsToBlock);
}

void UFighterCombatComponent::Dodge()
{
    ServerDodge();
}

void UFighterCombatComponent::ServerStartAttack_Implementation(bool bHeavy)
{
    BeginAttack(bHeavy);
}

void UFighterCombatComponent::BeginAttack(bool bHeavy)
{
    const float Now = GetWorld()->GetTimeSeconds();
    const float Cooldown = bHeavy ? 0.85f : 0.42f;
    if (CombatState == EFighterCombatState::KnockedOut ||
        CombatState == EFighterCombatState::HitStun ||
        CombatState == EFighterCombatState::Dodging ||
        Now - LastAttackTime < Cooldown)
    {
        return;
    }

    LastAttackTime = Now;
    SetState(EFighterCombatState::Attacking);
    GetWorld()->GetTimerManager().SetTimer(
        AttackHitTimer,
        FTimerDelegate::CreateUObject(this, &UFighterCombatComponent::ResolveAttack, bHeavy),
        bHeavy ? 0.28f : 0.12f,
        false);
    GetWorld()->GetTimerManager().SetTimer(
        ActionTimer,
        this,
        &UFighterCombatComponent::FinishAction,
        bHeavy ? 0.78f : 0.38f,
        false);
}

void UFighterCombatComponent::ResolveAttack(bool bHeavy)
{
    AFighterCharacter* Attacker = Cast<AFighterCharacter>(GetOwner());
    if (!Attacker || !Attacker->HasAuthority())
    {
        return;
    }

    const FVector Start = Attacker->GetActorLocation() + FVector(0.0f, 0.0f, 60.0f);
    const FVector End = Start + Attacker->GetActorForwardVector() * AttackReach;
    FCollisionQueryParams Params(SCENE_QUERY_STAT(FighterAttack), false, Attacker);
    TArray<FHitResult> Hits;
    GetWorld()->SweepMultiByChannel(
        Hits,
        Start,
        End,
        FQuat::Identity,
        ECC_Pawn,
        FCollisionShape::MakeSphere(AttackRadius),
        Params);

    for (const FHitResult& Hit : Hits)
    {
        AFighterCharacter* Victim = Cast<AFighterCharacter>(Hit.GetActor());
        if (Victim && Victim != Attacker && Victim->Combat)
        {
            Victim->Combat->ReceiveHit(Attacker, bHeavy ? HeavyDamage : LightDamage);
            break;
        }
    }
}

void UFighterCombatComponent::ServerSetBlocking_Implementation(bool bWantsToBlock)
{
    if (CombatState == EFighterCombatState::KnockedOut ||
        CombatState == EFighterCombatState::HitStun ||
        CombatState == EFighterCombatState::Dodging ||
        CombatState == EFighterCombatState::Attacking)
    {
        return;
    }
    SetState(bWantsToBlock ? EFighterCombatState::Blocking : EFighterCombatState::Neutral);
}

void UFighterCombatComponent::ServerDodge_Implementation()
{
    if (CombatState != EFighterCombatState::Neutral && CombatState != EFighterCombatState::Blocking)
    {
        return;
    }

    AFighterCharacter* Fighter = Cast<AFighterCharacter>(GetOwner());
    if (!Fighter)
    {
        return;
    }

    SetState(EFighterCombatState::Dodging);
    const FVector Direction = Fighter->GetActorForwardVector();
    Fighter->LaunchCharacter(Direction * 560.0f + FVector(0.0f, 0.0f, 80.0f), true, true);
    GetWorld()->GetTimerManager().SetTimer(ActionTimer, this, &UFighterCombatComponent::FinishAction, 0.42f, false);
}

void UFighterCombatComponent::ReceiveHit(AFighterCharacter* Attacker, float Damage)
{
    if (!GetOwner() || !GetOwner()->HasAuthority() ||
        CombatState == EFighterCombatState::KnockedOut ||
        CombatState == EFighterCombatState::Dodging)
    {
        return;
    }

    if (CombatState == EFighterCombatState::Blocking && Attacker)
    {
        const FVector ToAttacker = (Attacker->GetActorLocation() - GetOwner()->GetActorLocation()).GetSafeNormal2D();
        if (FVector::DotProduct(GetOwner()->GetActorForwardVector(), ToAttacker) > 0.25f)
        {
            Damage *= 0.2f;
            SetState(EFighterCombatState::Blocking);
        }
        else
        {
            SetState(EFighterCombatState::HitStun);
        }
    }
    else
    {
        SetState(EFighterCombatState::HitStun);
    }

    GetWorld()->GetTimerManager().ClearTimer(AttackHitTimer);
    GetWorld()->GetTimerManager().ClearTimer(ActionTimer);
    Health = FMath::Max(0.0f, Health - Damage);
    OnHealthChanged(Health, MaximumHealth);
    if (Health <= 0.0f)
    {
        SetState(EFighterCombatState::KnockedOut);
        if (ACharacter* Character = Cast<ACharacter>(GetOwner()))
        {
            Character->GetCharacterMovement()->DisableMovement();
        }
        return;
    }

    if (CombatState == EFighterCombatState::HitStun)
    {
        GetWorld()->GetTimerManager().SetTimer(ActionTimer, this, &UFighterCombatComponent::FinishAction, 0.32f, false);
    }
}

void UFighterCombatComponent::FinishAction()
{
    if (CombatState == EFighterCombatState::Attacking ||
        CombatState == EFighterCombatState::Dodging ||
        CombatState == EFighterCombatState::HitStun)
    {
        SetState(EFighterCombatState::Neutral);
    }
}

void UFighterCombatComponent::SetState(EFighterCombatState NewState)
{
    if (CombatState == NewState)
    {
        return;
    }
    CombatState = NewState;
    OnCombatStateChanged(CombatState);
    if (GetOwner())
    {
        GetOwner()->ForceNetUpdate();
    }
}

void UFighterCombatComponent::OnRep_Health()
{
    OnHealthChanged(Health, MaximumHealth);
}

void UFighterCombatComponent::OnRep_CombatState()
{
    OnCombatStateChanged(CombatState);
}
