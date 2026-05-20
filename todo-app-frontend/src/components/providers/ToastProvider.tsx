import { ToastContainer } from '../ui/Toast';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectToasts } from '../../store/selectors/uiSelectors';
import { uiActions } from '../../store/slices/uiSlice';

export const ToastProvider: React.FC = () => {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector(selectToasts);

  return (
    <ToastContainer
      toasts={toasts}
      onRemove={(id) => dispatch(uiActions.removeToast(id))}
    />
  );
};
