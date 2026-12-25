import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import WorkspaceView from "@/components/workspace/WorkspaceView";

export default function WorkspacePage() {
  return (
    <Container className="board-page py-10">
      <PageHeader
        eyebrow="Workspace"
        title="Your startup portfolio"
        description="Compare your ideas and track which ones to pursue, review or retire."
      />

      <div className="mt-8">
        <WorkspaceView />
      </div>
    </Container>
  );
}
