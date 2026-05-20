import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isTodosPath } from '../constants/routes';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectPanelTodoId } from '../store/selectors/todoSelectors';
import { collaborationActions } from '../store/slices/collaborationSlice';
import { todoActions } from '../store/slices/todoSlice';
import { uiActions } from '../store/slices/uiSlice';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts(): void {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const panelTodoId = useAppSelector(selectPanelTodoId);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (isEditableTarget(event.target)) {
        return;
      }

      if (
        event.key === 'n' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        isTodosPath(location.pathname)
      ) {
        event.preventDefault();
        dispatch(uiActions.setCreateTodoModalOpen(true));
        return;
      }

      if (event.key === 'Escape') {
        dispatch(uiActions.requestCloseModals());
        if (panelTodoId) {
          dispatch(todoActions.setPanelTodoId(null));
          dispatch(collaborationActions.clearCollaborators());
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, location.pathname, panelTodoId]);
}
