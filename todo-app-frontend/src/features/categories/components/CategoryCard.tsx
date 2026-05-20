import { Button } from '../../../components/ui/Button';
import type { Category } from '../../../types/todo.types';

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
  deleteLoading?: boolean;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onEdit,
  onDelete,
  deleteLoading = false,
}) => {
  return (
    <article className="category-card">
      <div className="category-card__main">
        <span
          className="category-card__dot"
          style={{ '--category-color': category.color } as React.CSSProperties}
        />
        <div className="category-card__info">
          <h3 className="category-card__name">{category.name}</h3>
        </div>
      </div>
      <div className="category-card__actions">
        <Button variant="secondary" size="sm" onClick={() => onEdit(category)}>
          Edit
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(category.id)}
          loading={deleteLoading}
          disabled={deleteLoading}
        >
          Delete
        </Button>
      </div>
    </article>
  );
};
