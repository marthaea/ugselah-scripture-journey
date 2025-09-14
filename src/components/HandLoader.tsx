import "./HandLoader.css";

interface HandLoaderProps {
  message?: string;
}

export const HandLoader = ({ message = "Loading..." }: HandLoaderProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-4">
      <div className="🤚">
        <div className="🌴"></div>
        <div className="👍"></div>
        <div className="👉"></div>
        <div className="👉"></div>
        <div className="👉"></div>
        <div className="👉"></div>
      </div>
      <p className="text-sm text-muted-foreground animate-pulse">{message}</p>
    </div>
  );
};