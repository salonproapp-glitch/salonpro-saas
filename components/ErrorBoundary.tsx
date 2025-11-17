'use client';

import React from "react";
import "@/styles/web.css"; // tus estilos web
import { RefreshCw, TriangleAlert } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex justify-center items-center min-h-screen bg-zinc-50 dark:bg-black">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 shadow-md max-w-lg w-full text-center">
            <TriangleAlert size={48} color="#ef4444" className="mx-auto" />
            <h2 className="text-2xl font-bold mt-4 mb-2 text-black dark:text-white">
              ¡Oops! Algo salió mal
            </h2>
            <p className="text-gray-600 dark:text-zinc-400 mb-4">
              La aplicación encontró un error inesperado
            </p>

            {this.state.error && (
              <div className="bg-red-100 text-red-800 rounded p-4 mb-4 text-left">
                <strong>Error:</strong> {this.state.error.message}
                {process.env.NODE_ENV === "development" && this.state.error.stack && (
                  <pre className="mt-2 text-xs">{this.state.error.stack}</pre>
                )}
              </div>
            )}

            <button
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded"
              onClick={this.handleReload}
            >
              <RefreshCw size={20} />
              Reintentar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
