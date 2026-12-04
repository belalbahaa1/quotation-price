import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata = {
  title: "REHAB EXCEPTION FOR KITCHENS AND WINDOWS — عرض سعر",
  description: "تطبيق عروض أسعار REHAB EXCEPTION FOR KITCHENS AND WINDOWS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className={`${cairo.className} min-h-screen bg-[#E6EEF4] text-slate-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
