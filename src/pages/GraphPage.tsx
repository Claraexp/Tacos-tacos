import { GraphView } from '../components/graph/GraphView';
import { useUIStore } from '../stores/uiStore';
import { Modal } from '../components/ui/Modal';
import { MemoryForm } from '../components/memory/MemoryForm';
import { useMemories } from '../hooks/useMemories';

export function GraphPage() {
  const { activeModal, closeModal } = useUIStore();
  const { createMemory } = useMemories();

  const handleCreateMemory = async (data: any) => {
    try {
      await createMemory(data);
      closeModal();
    } catch (error) {
      console.error('Error creating memory:', error);
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <GraphView />
      </div>

      {/* Create Memory Modal */}
      <Modal
        isOpen={activeModal === 'createMemory'}
        onClose={closeModal}
        title="Create Memory"
        size="lg"
      >
        <MemoryForm onSubmit={handleCreateMemory} onCancel={closeModal} />
      </Modal>
    </div>
  );
}
