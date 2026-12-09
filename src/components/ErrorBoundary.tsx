import { Component, ErrorInfo, ReactNode } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B120E] p-6 text-[#F6F2EA]">
          <div className="max-w-lg rounded-sm border border-[#C8A664]/35 bg-[#111C16] p-8">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#C8A664]">
              {SITE_CONFIG.brandName}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-normal text-[#F6F2EA]">
              Something went wrong loading this view.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#CFC9BD]">
              Please reload the page to try again, or visit the official Rajasthan Forest Department
              FMDSS portal directly for live safari permit availability.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-11 items-center justify-center rounded-sm bg-[#B89452] px-5 py-2.5 text-sm font-semibold text-[#0B120E] hover:bg-[#C8A664] cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href={SITE_CONFIG.officialLinks.fmdssPermitPortal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-sm border border-[#F6F2EA]/25 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] hover:border-[#C8A664]"
              >
                Official FMDSS Portal
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
