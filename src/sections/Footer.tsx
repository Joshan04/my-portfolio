import React from 'react';
import Container from '../components/Container';

const Footer = () => {
  return (
    <footer className="border-t border-[var(--border)] py-8">
      <Container className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="font-mono text-xs text-[var(--text-subtle)]">
          &copy; {new Date().getFullYear()} Boluwatife Ojo
        </p>
        <a
          href="#top"
          className="font-mono text-xs text-[var(--text-subtle)] transition-colors hover:text-[var(--accent)]"
        >
          Back to top ↑
        </a>
      </Container>
    </footer>
  );
};

export default Footer;
