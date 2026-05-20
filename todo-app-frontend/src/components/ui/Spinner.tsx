interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  className = '',
}) => {
  return (
    <div
      className={`spinner spinner--${size} ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
};
