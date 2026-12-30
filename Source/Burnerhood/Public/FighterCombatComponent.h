#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "FighterCombatComponent.generated.h"

class AFighterCharacter;

UENUM(BlueprintType)
enum class EFighterCombatState : uint8
{
    Neutral,
    Attacking,
    Blocking,
    Dodging,
    HitStun,
    KnockedOut
};

UCLASS(ClassGroup = (Combat), meta = (BlueprintSpawnableComponent))
class BURNERHOOD_API UFighterCombatComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UFighterCombatComponent();
    virtual void BeginPlay() override;

    void LightAttack();
    void HeavyAttack();
    void SetBlocking(bool bWantsToBlock);
    void Dodge();

    UFUNCTION(BlueprintPure, Category = "Combat")
    float GetHealth() const { return Health; }

    UFUNCTION(BlueprintPure, Category = "Combat")
    EFighterCombatState GetCombatState() const { return CombatState; }

    UFUNCTION(BlueprintImplementableEvent, Category = "Combat")
    void OnCombatStateChanged(EFighterCombatState NewState);

    UFUNCTION(BlueprintImplementableEvent, Category = "Combat")
    void OnHealthChanged(float NewHealth, float MaximumHealth);

protected:
    virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    float MaximumHealth = 100.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    float LightDamage = 8.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    float HeavyDamage = 16.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    float AttackReach = 155.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    float AttackRadius = 48.0f;

    UPROPERTY(ReplicatedUsing = OnRep_Health, BlueprintReadOnly, Category = "Combat")
    float Health = 100.0f;

    UPROPERTY(ReplicatedUsing = OnRep_CombatState, BlueprintReadOnly, Category = "Combat")
    EFighterCombatState CombatState = EFighterCombatState::Neutral;

private:
    UFUNCTION(Server, Reliable)
    void ServerStartAttack(bool bHeavy);

    UFUNCTION(Server, Reliable)
    void ServerSetBlocking(bool bWantsToBlock);

    UFUNCTION(Server, Reliable)
    void ServerDodge();

    UFUNCTION()
    void OnRep_Health();

    UFUNCTION()
    void OnRep_CombatState();

    void BeginAttack(bool bHeavy);
    void ResolveAttack(bool bHeavy);
    void FinishAction();
    void ReceiveHit(AFighterCharacter* Attacker, float Damage);
    void SetState(EFighterCombatState NewState);

    FTimerHandle AttackHitTimer;
    FTimerHandle ActionTimer;
    float LastAttackTime = -100.0f;
};
