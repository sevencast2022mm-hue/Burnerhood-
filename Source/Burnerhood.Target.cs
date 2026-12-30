using UnrealBuildTool;
using System.Collections.Generic;

public class BurnerhoodTarget : TargetRules
{
    public BurnerhoodTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("Burnerhood");
    }
}
