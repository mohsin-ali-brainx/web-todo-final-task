import { Link, useNavigate, useParams } from 'react-router-dom';
import { Spinner } from '../../components/ui/Spinner';
import {
  useDeleteTodoMutation,
  useGetTodoByIdQuery,
} from '../../api';
import { ROUTES } from '../../constants/routes';
import { extractErrorMessage } from '../../utils/errorHandler';
import { TodoDetailPanel } from './components/TodoDetailPanel';

export const TodoDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    data: todo,
    isLoading,
    isFetching,
    error,
  } = useGetTodoByIdQuery(id ?? '', { skip: !id });
  const [deleteTodo] = useDeleteTodoMutation();

  const loading = (isLoading || isFetching) && !todo;
  const errorMessage = error ? extractErrorMessage(error) : null;

  if (loading) {
    return (
      <div className="todo-detail-page__loading">
        <Spinner size="lg" />
      </div>
    );
  }

  if (errorMessage || !todo) {
    return (
      <div className="todo-detail-page">
        <p className="todo-detail-page__error">{errorMessage ?? 'Todo not found'}</p>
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
          void deleteTodo(todoId).then(() => navigate(ROUTES.TODOS));
        }}
      />
    </div>
  );
};
