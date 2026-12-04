'use client';

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

function LayoutContent({ children }) {
    const pathname = usePathname();
    const isAdminPage = pathname?.startsWith('/admin');

    if (isAdminPage) {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}

export default function LayoutWrapper({ children }) {
    return (
        <Suspense fallback={<div className="min-h-screen flex flex-col"><main className="flex-grow">{children}</main></div>} >
            <LayoutContent>{children}</LayoutContent>
        </Suspense>
    );
}