#pragma once

#include "CoreMinimal.h"
#include "FighterArchetype.generated.h"

USTRUCT(BlueprintType)
struct FFighterArchetype
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    FName Id;

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    FText Name;

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    FText FightingStyle;

    UPROPERTY(EditAnywhere, BlueprintReadOnly)
    FText SignatureMove;
};

namespace BurnerhoodRoster
{
    inline TArray<FFighterArchetype> CreateOriginalRoster()
    {
        const FName Ids[] = {
            TEXT("aiko"), TEXT("ren"), TEXT("mei"), TEXT("taro"),
            TEXT("sora"), TEXT("yuna"), TEXT("kenji"), TEXT("hana"),
            TEXT("daichi"), TEXT("emi"), TEXT("riku"), TEXT("naomi")
        };
        const TCHAR* Names[] = {
            TEXT("Aiko Mori"), TEXT("Ren Takeda"), TEXT("Mei Sato"),
            TEXT("Taro Ishikawa"), TEXT("Sora Watanabe"), TEXT("Yuna Kato"),
            TEXT("Kenji Arata"), TEXT("Hana Fujita"), TEXT("Daichi Endo"),
            TEXT("Emi Nakamura"), TEXT("Riku Hayashi"), TEXT("Naomi Kuroda")
        };
        const TCHAR* Styles[] = {
            TEXT("Karate"), TEXT("Kickboxing"), TEXT("Judo"),
            TEXT("Kyokushin"), TEXT("Taekwondo"), TEXT("Boxing"),
            TEXT("Jujutsu"), TEXT("Wushu"), TEXT("Sambo"),
            TEXT("Muay Thai"), TEXT("Kendo"), TEXT("Pankration")
        };
        const TCHAR* Moves[] = {
            TEXT("Rising Palm"), TEXT("Crosswind Kick"), TEXT("Shoulder Throw"),
            TEXT("Iron Gate"), TEXT("Skyline Roundhouse"), TEXT("Phantom Jab"),
            TEXT("Turning Lock"), TEXT("Red Crane"), TEXT("Low Sweep"),
            TEXT("Eight-Limb Barrage"), TEXT("Falling Star"), TEXT("Stone Breaker")
        };

        TArray<FFighterArchetype> Roster;
        Roster.Reserve(UE_ARRAY_COUNT(Ids));
        for (int32 Index = 0; Index < UE_ARRAY_COUNT(Ids); ++Index)
        {
            FFighterArchetype& Fighter = Roster.AddDefaulted_GetRef();
            Fighter.Id = Ids[Index];
            Fighter.Name = FText::FromString(Names[Index]);
            Fighter.FightingStyle = FText::FromString(Styles[Index]);
            Fighter.SignatureMove = FText::FromString(Moves[Index]);
        }
        return Roster;
    }
}
