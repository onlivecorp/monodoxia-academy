import React from 'react';
import Hero from '../components/Hero';
import Community from '../components/Community';
import Events from '../components/Events';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Newsletter from '../components/Newsletter';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Community />
      <Events />
      <Testimonials />
      <FAQ />
      <Newsletter />
    </>
  );
}
