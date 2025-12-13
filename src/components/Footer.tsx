export const Footer = () => {
  return (
    <footer className="mt-8 py-6 bg-transparent">
      <div className="container mx-auto px-4 text-center">
        <p className="text-xs text-muted-foreground/50">
          Made by{" "}
          <a 
            href="https://nexushavenn.netlify.app" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-muted-foreground/60 hover:text-muted-foreground/80 transition-colors"
          >
            Nexus
          </a>
        </p>
      </div>
    </footer>
  );
};