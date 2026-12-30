import './globals.css';
import ThemeProvider from '../components/layout/ThemeProvider';
import PendingPublishWorker from '../components/publish/PendingPublishWorker';
import { Toaster } from '../components/ui/toast';

export const metadata = {
  title: 'CreatorOps OS',
  description: 'Creator workflow infrastructure — campaign planning, AI repurposing, creator review, publishing, and analytics.',
  icons: {
    icon: [
      { url: '/favicon.jpeg', type: 'image/jpeg' },
      { url: '/logo.jpeg', type: 'image/jpeg' }
    ],
    shortcut: '/favicon.jpeg',
    apple: '/logo.jpeg'
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="light" data-theme="light" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var r=document.documentElement;r.classList.add('light');r.classList.remove('dark');r.dataset.theme='light';r.style.colorScheme='light';}catch(e){}})();`
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <PendingPublishWorker />
          {children}
          {/* Mounted once, above every route — action results are announced here
              instead of pushing a banner into whatever page you are reading. */}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
