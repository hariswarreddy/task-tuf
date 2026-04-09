import type { Metadata } from "next";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";

export const metadata: Metadata = {
  title: "Wall Calendar Challenge",
  description: "Interactive wall-style calendar component with range selection and notes"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="m-0 p-0 font-['Trebuchet_MS','Avenir_Next',Avenir,'Segoe_UI',sans-serif] cursor-none">
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}

