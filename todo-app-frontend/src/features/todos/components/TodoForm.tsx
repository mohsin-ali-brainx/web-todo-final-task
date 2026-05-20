import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { VALIDATION } from '../../../constants/config';
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
} from '../../../constants/ui';
import { useAppSelector } from '../../../store/hooks';
import { selectCategories } from '../../../store/selectors/categorySelectors';
import {
  selectTodoCreateState,
  selectTodoUpdateState,
} from '../../../store/selectors/todoSelectors';
import type { CreateTodoPayload, Priority, Todo } from '../../../types/todo.types';

const todoFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(VALIDATION.TITLE_MAX),
  description: z.string().max(VALIDATION.DESCRIPTION_MAX).optional(),
  priority: z.enum(PRIORITY_OPTIONS),
  categoryId: z.string().optional(),
  dueDate: z.string().optional(),
});

type TodoFormData = z.infer<typeof todoFormSchema>;

const priorities = PRIORITY_OPTIONS.map((value) => ({
  value,
  label: PRIORITY_LABELS[value],
}));

interface TodoFormProps {
  initialValues?: Partial<Todo>;
  onSubmit: (payload: CreateTodoPayload) => void;
  onCancel: () => void;
  submitLabel?: string;
  isEdit?: boolean;
}

export const TodoForm: React.FC<TodoFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel,
  isEdit = false,
}) => {
  const categories = useAppSelector(selectCategories);
  const createState = useAppSelector(selectTodoCreateState);
  const updateState = useAppSelector(selectTodoUpdateState);
  const { loading, error } = isEdit ? updateState : createState;

  const defaultPriority: Priority =
    initialValues?.priority && PRIORITY_OPTIONS.includes(initialValues.priority)
      ? initialValues.priority
      : 'medium';

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<TodoFormData>({
    resolver: zodResolver(todoFormSchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      priority: defaultPriority,
      categoryId: initialValues?.categoryId ?? '',
      dueDate: initialValues?.dueDate
        ? initialValues.dueDate.slice(0, 16)
        : '',
    },
  });

  const handleFormSubmit = (data: TodoFormData): void => {
    onSubmit({
      title: data.title,
      description: data.description || undefined,
      priority: data.priority,
      categoryId: data.categoryId || undefined,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
    });
  };

  const defaultSubmitLabel = isEdit ? 'Save Changes' : 'Create Todo';

  return (
    <form className="todo-form" onSubmit={handleSubmit(handleFormSubmit)}>
      {error && <div className="todo-form__error">{error}</div>}
      <Input
        label="Title"
        error={errors.title?.message}
        disabled={loading}
        {...register('title')}
      />
      <div className="input-group">
        <label className="input-group__label" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          className="input-group__input input-group__textarea"
          rows={3}
          disabled={loading}
          {...register('description')}
        />
      </div>

      <div className="input-group">
        <span className="input-group__label">Priority</span>
        <Controller
          name="priority"
          control={control}
          render={({ field }) => (
            <div className="todo-form__priority-toggle" role="group">
              {priorities.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`todo-form__priority-btn todo-form__priority-btn--${p.value} ${field.value === p.value ? 'todo-form__priority-btn--active' : ''}`}
                  onClick={() => field.onChange(p.value)}
                  disabled={loading}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        />
      </div>

      <div className="input-group">
        <label className="input-group__label" htmlFor="categoryId">
          Category
        </label>
        <select
          id="categoryId"
          className="input-group__input"
          disabled={loading}
          {...register('categoryId')}
        >
          <option value="">None</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="Due date"
        type="datetime-local"
        error={errors.dueDate?.message}
        disabled={loading}
        {...register('dueDate')}
      />

      <div className="todo-form__actions">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {submitLabel ?? defaultSubmitLabel}
        </Button>
      </div>
    </form>
  );
};
