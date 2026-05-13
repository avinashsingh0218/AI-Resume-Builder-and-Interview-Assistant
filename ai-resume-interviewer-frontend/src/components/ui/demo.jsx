'use client'

import React from 'react'
import { SplineScene } from './splite'
import { Spotlight } from './spotlight'
import { CheckCircle, Zap } from 'lucide-react'

export function Demo() {
  return (
    <div className="w-full h-[500px] relative bg-background rounded-3xl overflow-hidden border border-border shadow-2xl group">
      <Spotlight
        className="-top-40 left-0 md:left-60 md:-top-20"
        fill="#6366f1"
      />
      
      <div className="flex h-full flex-col md:flex-row">
        {/* Left Content */}
        <div className="flex-1 p-8 md:p-12 relative z-10 flex flex-col justify-center">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 bg-gradient-to-br from-slate-900 to-slate-500 bg-clip-text text-transparent">
            AI Career <br /> Platform
          </h1>
          <p className="text-slate-500 text-lg mb-8 max-w-sm font-medium">
            Step into the future of job preparation with realistic AI-powered simulations and expert resume analysis.
          </p>
          
          <div className="space-y-4 mb-8">
             {[
               { icon: Zap, text: 'Real-time AI Feedback' },
               { icon: CheckCircle, text: 'Tailored Questioning' },
             ].map((item, i) => (
               <div key={i} className="flex items-center gap-3 text-sm font-bold text-slate-500">
                 <item.icon className="w-5 h-5 text-accent" />
                 {item.text}
               </div>
             ))}
          </div>
          
          <button className="w-fit px-8 py-4 bg-accent text-white rounded-xl font-bold shadow-xl shadow-accent/20 hover:scale-105 transition-all">
             Initialize Session
          </button>
        </div>

        {/* Right Content - Spline Scene */}
        <div className="flex-1 relative min-h-[300px]">
           <SplineScene 
             scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode"
             className="w-full h-full"
           />
        </div>
      </div>
    </div>
  )
}
