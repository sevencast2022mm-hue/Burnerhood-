#include "BurnerhoodGameMode.h"

#include "FighterCharacter.h"
#include "GameFramework/PlayerController.h"

ABurnerhoodGameMode::ABurnerhoodGameMode()
{
    DefaultPawnClass = AFighterCharacter::StaticClass();
    PlayerControllerClass = APlayerController::StaticClass();
}
