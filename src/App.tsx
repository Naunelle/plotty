import { useLayoutEffect, useState } from "react";
import styles from "./App.module.css";
import { ChapterBar } from "./features/chapters/ChapterBar.tsx";
import { About } from "./features/frame/About.tsx";
import { FileButtons } from "./features/frame/FileButtons.tsx";
import header from "./features/frame/Header.module.css";
import { HistoryButtons } from "./features/frame/HistoryButtons.tsx";
import { LookSwitch } from "./features/frame/LookSwitch.tsx";
import docks from "./features/docks/Dock.module.css";
import { measuredWork } from "./features/docks/measuredWork.ts";
import { useDockRoom } from "./features/docks/useDockRoom.ts";
import { TextPanel } from "./features/text/TextPanel.tsx";
import { FindDock } from "./features/find/FindDock.tsx";
import { AutosaveNotice, RecoveryNotice } from "./features/frame/Notices.tsx";
import { StartOver } from "./features/frame/StartOver.tsx";
import { StoryRow } from "./features/frame/StoryRow.tsx";
import { useDocumentTitle, useSaveOnLeaving, useUndoKeys } from "./features/frame/useAppEvents.ts";
import { measuredHeader } from "./features/frame/measuredHeader.ts";
import { ViewBar } from "./features/frame/ViewBar.tsx";
import { WorkspaceButtons } from "./features/frame/WorkspaceButtons.tsx";
import { ViewTabs } from "./features/frame/ViewTabs.tsx";
import { Windows } from "./features/workspace/Windows.tsx";
import { views } from "./features/views/views.ts";
import { WorkspaceContext, useWorkspaceState } from "./features/workspace/workspace.ts";
import { inScope } from "./model/cards.ts";
import type { Card, ChapterScope } from "./model/types.ts";
import type { Project } from "./state/project.ts";
import { ProjectContext, useProject, useStory } from "./state/useProject.ts";
import { useSetting } from "./state/useSetting.ts";
import { fullWidthSetting, lookSetting, tabsSetting } from "./storage/settings.ts";
import { LookContext, lookFor } from "./theme/looks.ts";
import { Button } from "./ui/Button.tsx";
import { Dialog } from "./ui/Dialog.tsx";
import { downloadText } from "./ui/download.ts";
import { HelpContext } from "./ui/helpContext.ts";
import { VersionLabel } from "./ui/VersionLabel.tsx";

const WHOLE_BOOK = "all";

export default function App({ project }: { project: Project }) {
  return (
    <ProjectContext value={project}>
      <Workspace />
    </ProjectContext>
  );
}

function Workspace() {
  return (
    <WorkspaceContext value={useWorkspaceState()}>
      <StoryShape />
    </WorkspaceContext>
  );
}

function StoryShape() {
  const project = useProject();
  const { title } = useStory();
  const [tabs] = useSetting(tabsSetting);
  const [lookId, setLookId] = useSetting(lookSetting);
  const [isFullWidth, setFullWidth] = useSetting(fullWidthSetting);
  const [viewId, setViewId] = useState(tabs.start);
  const [scope, setScope] = useState<ChapterScope>(WHOLE_BOOK);
  const [hasHelp, setHelp] = useState(false);
  const [isOldFile, setOldFile] = useState(false);
  const look = lookFor(lookId);

  const dockRoom = useDockRoom(viewId);

  useUndoKeys(project);
  useSaveOnLeaving(project);
  useDocumentTitle(title);
  useLayoutEffect(() => {
    document.documentElement.dataset.look = look.id;
  }, [look]);

  /** Another story starts with all its chapters in view. */
  const afterOpening = (isOpen: boolean) => {
    if (isOpen) setScope(WHOLE_BOOK);
    else setOldFile(true);
  };
  /** Opens a view where this scene is in sight. */
  const openView = (id: string, { chapterId }: Card) => {
    setViewId(id);
    if (!inScope(scope, chapterId)) setScope(WHOLE_BOOK);
  };
  const exportStory = () => {
    const { name, md } = project.exportFile();
    downloadText(name, md);
    project.markExported(name);
  };

  return (
    <LookContext value={look}>
      <HelpContext value={hasHelp}>
        <div className={isFullWidth ? styles.app : `${styles.app} ${styles.standard}`}>
          <header ref={measuredHeader} className={header.header}>
            <div className={header.top}>
              <ViewTabs tabs={tabs} current={viewId} onOpen={setViewId} />
              <span className={header.group}>
                <Button
                  kind="bar"
                  aria-pressed={hasHelp}
                  title="Show or hide short explanatory notes next to the controls"
                  onClick={() => setHelp(!hasHelp)}
                >
                  ? Help
                </Button>
                <Button
                  kind="bar"
                  aria-pressed={isFullWidth}
                  title="Use the whole width of the window, for big screens"
                  onClick={() => setFullWidth(!isFullWidth)}
                >
                  ↔ Full width
                </Button>
              </span>
              <span className={header.group}>
                <HistoryButtons />
                <WorkspaceButtons view={viewId} onOpenView={openView} />
                <FileButtons
                  onImport={(name, md) => afterOpening(project.importFile(name, md))}
                  onExport={exportStory}
                />
                <StartOver
                  onStart={(firstScenes) => {
                    project.startOver(firstScenes);
                    setScope(WHOLE_BOOK);
                  }}
                />
                <LookSwitch onChange={setLookId} />
                <About />
              </span>
            </div>
            <StoryRow />
          </header>
          <RecoveryNotice onRestore={(copy) => afterOpening(project.restore(copy))} />
          <AutosaveNotice />
          <ChapterBar scope={scope} setScope={setScope} onDownload={exportStory} />
          <div ref={measuredWork} className={docks.work} style={dockRoom}>
            <main>
              <h1 className={styles.heading}>Story Shape</h1>
              <ViewBar view={viewId} onOpenCount={() => setViewId("Count")} />
              {views
                .filter((view) => view.id === viewId)
                .map(({ id, component: View }) => (
                  <View key={id} name={id} scope={scope} setScope={setScope} />
                ))}
            </main>
            <TextPanel view={viewId} />
            <FindDock />
          </div>
          <Windows scope={scope} view={viewId} />
          <VersionLabel {...__BUILD__} />
          {isOldFile && (
            <Dialog
              title="This file is from an older version"
              onClose={() => setOldFile(false)}
              actions={<Button onClick={() => setOldFile(false)}>OK</Button>}
            >
              <p>
                It still uses the old act structure. Run it through the Story Shape file converter
                first, then import the updated file here.
              </p>
            </Dialog>
          )}
        </div>
      </HelpContext>
    </LookContext>
  );
}
