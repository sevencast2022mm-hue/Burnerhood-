using UnrealBuildTool;
using System.Collections.Generic;

public class BurnerhoodEditorTarget : TargetRules
{
    public BurnerhoodEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("Burnerhood");
    }
}
