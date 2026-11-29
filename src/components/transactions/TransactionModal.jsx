import Modal from '../common/Modal';
import TransactionForm from './TransactionForm';

export default function TransactionModal({
  isOpen,
  onClose,
  defaultType = 'expense',
  editingTransaction = null,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
      subtitle={
        editingTransaction
          ? 'Update the details below. Dashboard and budgets refresh automatically.'
          : 'Record a new income or expense entry to your ledger.'
      }
    >
      <TransactionForm
        defaultType={defaultType}
        editingTransaction={editingTransaction}
        onSuccess={onClose}
        onCancel={onClose}
      />
    </Modal>
  );
}
