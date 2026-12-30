#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "FighterCharacter.generated.h"

class UCameraComponent;
class USpringArmComponent;
class UFighterCombatComponent;

UCLASS()
class BURNERHOOD_API AFighterCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    AFighterCharacter();
    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
    virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Combat")
    TObjectPtr<UFighterCombatComponent> Combat;

    UPROPERTY(Replicated, EditAnywhere, BlueprintReadWrite, Category = "Fighter")
    FText FighterDisplayName;

protected:
    virtual void BeginPlay() override;

private:
    void MoveForward(float Value);
    void MoveRight(float Value);
    void StartBlock();
    void StopBlock();

    UPROPERTY(VisibleAnywhere, Category = "Camera")
    TObjectPtr<USpringArmComponent> CameraBoom;

    UPROPERTY(VisibleAnywhere, Category = "Camera")
    TObjectPtr<UCameraComponent> FollowCamera;
};
