import { Outlet } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="auth-layout">
      <div className="auth-layout__card">
        <div className="auth-layout__brand">
          <span className="auth-layout__logo">✓</span>
          <h1 className="auth-layout__title">TodoApp</h1>
          <p className="auth-layout__subtitle">Collaborative task management</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
};
