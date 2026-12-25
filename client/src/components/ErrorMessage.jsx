const ErrorMessage = ({ children }) =>
  children ? (
    <p role="alert" className="error-message">
      {children}
    </p>
  ) : null;

export default ErrorMessage;
