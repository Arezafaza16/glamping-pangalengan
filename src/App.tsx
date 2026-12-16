/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Features } from './components/Features';
import { Packages } from './components/Packages';
import { Accommodations } from './components/Accommodations';
import { Gallery } from './components/Gallery';
import { VisionMission } from './components/VisionMission';
import { TeamSection } from './components/TeamSection';
import { ClientSection } from './components/ClientSection';
import { CtaSection } from './components/CtaSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { PackageItem } from './types';

// Each <Suspense> boundary is hydrated as its own small unit, so React can yield to
// the browser between sections instead of hydrating the whole page in one long task.
export default function App() {
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(null);

  const handleSelectPackage = (pkg: PackageItem) => {
    setSelectedPackage(pkg);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-[#209eb6]/20 selection:text-[#126374]">
      {/* Sticky Navigation */}
      <Suspense fallback={null}><Navbar /></Suspense>

      <main>
        {/* 1. Hero Section */}
        <Hero />

        {/* 2. About Us Section */}
        <Suspense fallback={null}><About /></Suspense>

        {/* 3. Experience / Why Choose Us */}
        <Suspense fallback={null}><Features /></Suspense>

        {/* 4. Packages Section */}
        <Suspense fallback={null}><Packages onSelectPackage={handleSelectPackage} /></Suspense>

        {/* 5. Accommodations Section */}
        <Suspense fallback={null}><Accommodations /></Suspense>

        {/* 6. Adventure Gallery */}
        <Suspense fallback={null}><Gallery /></Suspense>

        {/* 6. Vision & Mission */}
        <Suspense fallback={null}><VisionMission /></Suspense>

        {/* 7. Team Members */}
        <Suspense fallback={null}><TeamSection /></Suspense>

        {/* 8. Clients Section */}
        <Suspense fallback={null}><ClientSection /></Suspense>

        {/* 8. Call-to-Action Section */}
        <Suspense fallback={null}><CtaSection /></Suspense>

        {/* 8. Contact & Inquiry Section */}
        <Suspense fallback={null}><ContactSection selectedPackage={selectedPackage} /></Suspense>
      </main>

      {/* Footer */}
      <Suspense fallback={null}><Footer /></Suspense>

      {/* Persistent WhatsApp Floating Button */}
      <Suspense fallback={null}><FloatingWhatsApp /></Suspense>
    </div>
  );
}
