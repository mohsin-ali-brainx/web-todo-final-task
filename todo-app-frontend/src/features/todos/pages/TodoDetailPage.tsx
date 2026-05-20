import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Spinner } from '../../../components/ui/Spinner';
import { ROUTES } from '../../../constants/routes';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectSelectedTodo,
  selectTodoFetchState,
} from '../../../store/selectors/todoSelectors';
import { todoActions } from '../../../store/slices/todoSlice';
import { collaborationActions } from '../../../store/slices/collaborationSlice';
import { TodoDetailPanel } from '../components/TodoDetailPanel';

export const TodoDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const todo = useAppSelector(selectSelectedTodo);
  const { loading, error } = useAppSelector(selectTodoFetchState);

  useEffect(() => {
    if (id) {
      dispatch(todoActions.fetchTodoByIdRequest(id));
      dispatch(collaborationActions.fetchCollaboratorsRequest(id));
    }
    return () => {
      dispatch(todoActions.clearSelectedTodo());
      dispatch(collaborationActions.clearCollaborators());
    };
  }, [id, dispatch]);

  if (loading && !todo) {
    return (
      <div className="todo-detail-page__loading">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !todo) {
    return (
      <div className="todo-detail-page">
        <p className="todo-detail-page__error">{error ?? 'Todo not found'}</p>
        <Link to={ROUTES.TODOS}>Back to todos</Link>
      </div>
    );
  }

  return (
    <div className="todo-detail-page">
      <Link to={ROUTES.TODOS} className="todo-detail-page__back">
        ← Back to todos
      </Link>
      <TodoDetailPanel
        todo={todo}
        onClose={() => navigate(ROUTES.TODOS)}
        onDelete={(todoId) => {
          dispatch(todoActions.deleteTodoRequest(todoId));
          navigate(ROUTES.TODOS);
        }}
      />
    </div>
  );
};
