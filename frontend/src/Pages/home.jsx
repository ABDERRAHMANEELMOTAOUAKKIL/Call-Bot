import React from "react";
import '../styles/index.css';
import boot from '../assets/Call_bots.png'
import { Link } from "react-router-dom";

export default function home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAF9F6] to-[#f0efeb] flex flex-col items-center justify-center p-4">
      <div className="max-w-6xl w-full flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Left Content */}
        <div className="lg:w-1/2 space-y-8">
          <h1 className="text-6xl font-bold text-[#0F172A] leading-tight">
            Transform Your <br />
            <span className="text-[#028466]">Customer Service</span>
          </h1>
          <p className="text-xl text-[#0F172A] font-medium">
            Experience the future of customer support: 
            <span className="block mt-2 font-bold text-[#028466]">Try Your First Call!</span>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <div className="flex flex-col gap-6 pt-6">
              <Link to="/login">
                <button className="w-64 bg-[#028466] hover:bg-[#026b54] text-white px-12 py-10 rounded-full text-xl font-medium transform hover:scale-105 transition-all shadow-lg">
                  Call Now
                </button>
              </Link>
              <Link to="/register">
                <button className="w-64 border-3 border-[#028466] text-[#028466] hover:bg-[#028466] hover:text-white px-12 py-10 rounded-full text-xl font-medium transform hover:scale-105 transition-all">
                  Sign Up
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Image & Illustration */}
        <div className="lg:w-1/2 mt-10 lg:mt-0">
          <div className="relative w-full max-w-md mx-auto transform hover:scale-105 transition-all duration-500">
            <div className="absolute inset-0 bg-[#028466] rounded-3xl blur-xl opacity-20"></div>
            <img
              src={boot}
              alt="Call Bot Assistant"
              className="w-full relative z-10 rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
