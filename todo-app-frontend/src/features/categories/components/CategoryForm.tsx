import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import {
  CATEGORY_COLOR_PRESETS,
  DEFAULT_CATEGORY_COLOR,
} from '../../../constants/categories';
import { VALIDATION } from '../../../constants/config';
import type {
  Category,
  CreateCategoryPayload,
} from '../../../types/todo.types';

const categoryFormSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(VALIDATION.CATEGORY_MAX, `Max ${VALIDATION.CATEGORY_MAX} characters`),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Pick a valid color'),
});

type CategoryFormData = z.infer<typeof categoryFormSchema>;

interface CategoryFormProps {
  initialValues?: Category;
  onSubmit: (payload: CreateCategoryPayload) => void;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
  submitLabel?: string;
}

export const CategoryForm: React.FC<CategoryFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  loading = false,
  error,
  submitLabel,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      color: initialValues?.color ?? DEFAULT_CATEGORY_COLOR,
    },
  });

  const selectedColor = watch('color');

  const handleFormSubmit = (data: CategoryFormData): void => {
    onSubmit({
      name: data.name.trim(),
      color: data.color,
    });
  };

  return (
    <form className="category-form" onSubmit={handleSubmit(handleFormSubmit)}>
      {error && <div className="category-form__error">{error}</div>}
      <Input
        label="Name"
        error={errors.name?.message}
        disabled={loading}
        maxLength={VALIDATION.CATEGORY_MAX}
        {...register('name')}
      />

      <div className="input-group">
        <span className="input-group__label">Color</span>
        <div className="category-form__colors" role="group" aria-label="Color">
          {CATEGORY_COLOR_PRESETS.map((color) => (
            <button
              key={color}
              type="button"
              className={`category-form__swatch ${selectedColor === color ? 'category-form__swatch--active' : ''}`}
              style={{ '--swatch-color': color } as React.CSSProperties}
              onClick={() => setValue('color', color, { shouldValidate: true })}
              disabled={loading}
              aria-label={`Color ${color}`}
              aria-pressed={selectedColor === color}
            />
          ))}
        </div>
        <div className="category-form__custom-color">
          <input
            type="color"
            className="category-form__color-input"
            value={selectedColor}
            onChange={(e) =>
              setValue('color', e.target.value, { shouldValidate: true })
            }
            disabled={loading}
            aria-label="Custom color"
          />
        </div>
        {errors.color?.message && (
          <span className="input-group__error">{errors.color.message}</span>
        )}
      </div>

      <div className="category-form__preview">
        <span
          className="category-form__preview-dot"
          style={{ '--category-color': selectedColor } as React.CSSProperties}
        />
        <span className="category-form__preview-name">
          {watch('name') || 'Preview'}
        </span>
      </div>

      <div className="category-form__actions">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {submitLabel ?? (initialValues ? 'Save Changes' : 'Create Category')}
        </Button>
      </div>
    </form>
  );
};
