# Bloodworks shell presets

Keep the geometry, document, and action system shared. A layout controls panel placement, density, and which tools start visible. A separate navigation profile controls shortcuts. Switching either preference preserves selection, camera, hidden components, and assembly playback.

| Reference | Pattern worth borrowing |
| --- | --- |
| SOLIDWORKS | A linked component hierarchy, contextual tools, and a compact heads-up view control. |
| Fusion | A collapsible component browser, a canvas-first workspace, and independently configurable mouse profiles. |
| AutoCAD | A keyboard-first command composer with prompts and autocomplete. Windows uses a ribbon. Mac uses Tool Sets and dockable palettes. |

- [SOLIDWORKS layout](https://help.solidworks.com/2025/English/SolidWorks/acadhelp/c_Screen_Layout.htm) · [Middle mouse](https://help.solidworks.com/2026/english/SolidWorks/Sldworks/r_Middle_Mouse_Button.htm?id=4.1.18)
- [Fusion interface](https://help.autodesk.com/cloudhelp/ENU/Fusion-GetStarted/files/GS-THE-FUSION-INTERFACE.htm) · [Mouse profiles](https://help.autodesk.com/cloudhelp/ENU/Fusion-GetStarted/files/GUID-878489CD-3A23-4303-8450-C2F4F8E410B1.htm)
- [AutoCAD Windows](https://help.autodesk.com/view/ACD/2026/ENU/index.html?guid=GUID-5B6347C1-B458-4336-AB2A-C16AF161B755) · [AutoCAD Mac](https://help.autodesk.com/view/ACDMAC/2026/ENU/?guid=GUID-625D0F08-A320-48A1-9E36-01F06CF51502)

| Preset | Layout |
| --- | --- |
| Assembly Studio | Persistent assembly tree, short tool row, selection inspector. |
| Design Canvas | Collapsible component drawer, floating camera navigation, a strip for assembly playback. |
| Drafting Desk | Orthographic viewport, contextual tools, and a bottom command input. |
| Assembly Review | Large touch targets, assembly steps, and room for annotations. |

Fusion and SOLIDWORKS have different defaults for Shift plus middle drag. Keep the current Bloodworks binding for pan as the default and offer alternatives explicitly. Keep shortcuts out of text fields. Label the playback strip as assembly steps. A parametric feature timeline is a different model. Drawing-specific controls in a concept should appear in a working shell only when the corresponding actions are available.

Test each working preset using the same task: select the brass plate, hide its parent group, restore it, switch layouts, and measure the same edge.

## Concept images

- [Assembly Studio](assembly-studio.png) offers a lower-density assembly layout.
- [Expert Assembly](expert-assembly.png) applies the density and workflow cues of the supplied screenshot to an original Bloodworks layout. It is the denser alternative for the assembly slot in the four-preset lineup.
- [Design Canvas](design-canvas.png) emphasizes assembly playback.
- [Drafting Desk](drafting-desk.png) emphasizes command entry and precision inspection.
- [Assembly Review](assembly-review.png) emphasizes touch assembly instructions.

Generated with the built-in image tool. The geometry, tree entries, and inspector values illustrate the proposed interfaces. Use the live model's authoritative geometry, relationships, and measured values in implementation.
