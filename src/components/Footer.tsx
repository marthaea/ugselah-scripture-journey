export const Footer = () => {
  return (
    <footer className="mt-16 py-8 border-t border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm text-muted-foreground">
          Feito por essas pessoas maravilhosas da{" "}
          <a 
            href="https://nexushavenn.netlify.app" 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-medium text-accent hover:text-accent/80 transition-colors underline"
          >
            Nexus
          </a>
        </p>
      </div>
    </footer>
  );
};