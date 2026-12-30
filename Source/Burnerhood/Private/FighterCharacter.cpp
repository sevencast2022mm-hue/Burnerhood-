#include "FighterCharacter.h"

#include "Camera/CameraComponent.h"
#include "FighterCombatComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "Net/UnrealNetwork.h"

AFighterCharacter::AFighterCharacter()
{
    bReplicates = true;
    SetReplicateMovement(true);
    NetUpdateFrequency = 60.0f;
    FighterDisplayName = FText::FromString(TEXT("Fighter"));

    bUseControllerRotationYaw = true;
    GetCharacterMovement()->bOrientRotationToMovement = false;
    GetCharacterMovement()->MaxWalkSpeed = 420.0f;
    GetCharacterMovement()->BrakingDecelerationWalking = 1800.0f;

    CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
    CameraBoom->SetupAttachment(RootComponent);
    CameraBoom->TargetArmLength = 460.0f;
    CameraBoom->SetRelativeLocation(FVector(0.0f, 0.0f, 85.0f));
    CameraBoom->bUsePawnControlRotation = true;

    FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
    FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
    FollowCamera->bUsePawnControlRotation = false;

    Combat = CreateDefaultSubobject<UFighterCombatComponent>(TEXT("Combat"));
}

void AFighterCharacter::BeginPlay()
{
    Super::BeginPlay();
}

void AFighterCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);
    check(PlayerInputComponent);

    PlayerInputComponent->BindAxis(TEXT("MoveForward"), this, &AFighterCharacter::MoveForward);
    PlayerInputComponent->BindAxis(TEXT("MoveRight"), this, &AFighterCharacter::MoveRight);
    PlayerInputComponent->BindAxis(TEXT("Turn"), this, &APawn::AddControllerYawInput);
    PlayerInputComponent->BindAxis(TEXT("LookUp"), this, &APawn::AddControllerPitchInput);
    PlayerInputComponent->BindAction(TEXT("LightAttack"), IE_Pressed, Combat, &UFighterCombatComponent::LightAttack);
    PlayerInputComponent->BindAction(TEXT("HeavyAttack"), IE_Pressed, Combat, &UFighterCombatComponent::HeavyAttack);
    PlayerInputComponent->BindAction(TEXT("Block"), IE_Pressed, this, &AFighterCharacter::StartBlock);
    PlayerInputComponent->BindAction(TEXT("Block"), IE_Released, this, &AFighterCharacter::StopBlock);
    PlayerInputComponent->BindAction(TEXT("Dodge"), IE_Pressed, Combat, &UFighterCombatComponent::Dodge);
}

void AFighterCharacter::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps);
    DOREPLIFETIME(AFighterCharacter, FighterDisplayName);
}

void AFighterCharacter::MoveForward(float Value)
{
    if (Controller && !FMath::IsNearlyZero(Value))
    {
        AddMovementInput(GetActorForwardVector(), Value);
    }
}

void AFighterCharacter::MoveRight(float Value)
{
    if (Controller && !FMath::IsNearlyZero(Value))
    {
        AddMovementInput(GetActorRightVector(), Value);
    }
}

void AFighterCharacter::StartBlock()
{
    Combat->SetBlocking(true);
}

void AFighterCharacter::StopBlock()
{
    Combat->SetBlocking(false);
}
