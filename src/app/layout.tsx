import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import MetaPixel from "@/components/MetaPixel";
// import ChatFloatingButton from "@/components/ChatFloatingButton";
import ErrorBoundary from "@/components/ErrorBoundary";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://crazy-turtle.com'),
  title: {
    default: "Crazy Turtle | 360° Digital Solutions & Marketing Genie",
    template: "%s | Crazy Turtle"
  },
  description: "Crazy Turtle is a premier global marketing agency providing 360° solutions, from advanced digital marketing and media buying to custom web development and RE consultation.",
  keywords: ["Marketing Agency", "Digital Solutions", "Crazy Turtle", "Web Development", "Media Buying", "Renewable Energy Consultation", "Business Automation"],
  authors: [{ name: "Crazy Turtle Team" }],
  creator: "Crazy Turtle",
  publisher: "Crazy Turtle",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://crazy-turtle.com",
    title: "Crazy Turtle | Your Marketing Genie for 360° Success",
    description: "Transform your business with Crazy Turtle's 360° marketing solutions. Advanced digital strategies, custom development, and professional consultation.",
    siteName: "Crazy Turtle",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Crazy Turtle - 360° Digital Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Crazy Turtle | Your Marketing Genie",
    description: "Unlock growth with 360° marketing and digital solutions from Crazy Turtle.",
    images: ["/og-image.svg"],
    creator: "@CrazyTurtle",
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <ErrorBoundary>
          <Providers>
            <MetaPixel />
            {children}
            {/* <ChatFloatingButton /> */}
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}