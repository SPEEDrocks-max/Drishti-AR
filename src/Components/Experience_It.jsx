
import React, { useCallback } from 'react';
import { useNavigate } from "react-router-dom";
import Tilt from './Tilt';
import Card from './Card';
import Wheel from "./Wheel";

const Experience_It = React.memo(() => {
    const navigate = useNavigate();
    
    const handleEnterAR = useCallback(() => {
      navigate("/AR");
    }, [navigate]);
    
 return (
  <section id='projects' className='bg-black pb-52 '>
    <div className='container mx-auto px-3 md:px-10'>
      <div className='px-5 py-32'>
        <p className='font-circular-web text-lg text-blue-50 '> Monuments</p>
        <p className='max-w-md font-circular-web text-lg text-blue-50 opacity-50'>Welcome to a digital sanctuary for India's cultural treasures. Here, we transform our most iconic heritage sites into hyper-realistic 3D models you can explore right from your device. Each monument is a doorway to the past, embedded with the stories, legends, and architectural secrets that shaped its history. Discover the legends etched in stone and witness history come alive in your own space.</p>
      </div>
      <Tilt className='border-hsla mb-7 h-96 w-full overflow-hidden rounded-md md:h-[65vh]'>
        < Card 
        src = "videos/2.mp4"
        priority={true}
        title = {
          <div className='mt-2 text-4xl sm:text-6xl md:text-8xl lg:text-9xl text-white leading-tight'>ENTER THE WORLD OF AR</div>
        }
        description={
          <div className=' flex  flex-col justify-center p-2  '>
              <button onClick={handleEnterAR}
                className='bg-black/70 text-white text-2xl px-6 py-3 rounded-2xl shadow-lg hover:bg-white hover:text-black transition-all duration-300'>Enter</button>
          </div>
          
        }
        isComingSoon={false}
        />
      </Tilt>
      <div className='grid min-h-screen grid-cols-1 md:grid-cols-2 gap-7'>
        {/* Konark Sun Temple Card */}
        <Tilt className='bento-tilt_1 w-full h-full min-h-[400px] overflow-hidden'>
          <Card 
            src="videos/Untitled1.mp4"
            priority={true}
            title={<>The Konark Sun Temple</>}
            description='Behold a monumental marvel of Kalinga architecture and a UNESCO World Heritage site. Conceived in the 13th century as a colossal chariot for the Sun God, Surya, the temple stands on 24 intricately carved wheels, symbolically pulled by seven mighty horses. Every surface tells a story, making it a masterpiece of religious and artistic expression.'
            href=""
          />
        </Tilt>
        
        {/* Wheel Component */}
        <div className='w-full overflow-hidden rounded-md'>
          <Wheel /> 
        </div>
        
        {/* Coming Soon Section */}
        <Tilt className='bento-tilt_1 col-span-1 md:col-span-2 min-h-[200px] md:min-h-[250px]'>
          <div className='flex size-full bg-gray-800 items-center justify-center p-4 sm:p-6 md:p-8'>
            <h1 className='text-center text-white font-zentry font-black text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl leading-tight max-w-4xl'>
              More <b className='text-amber-400'>M</b>onuments <b className='text-amber-400'>C</b>oming Soon
            </h1>
          </div>
        </Tilt>
      </div>
      
    </div>
  </section>
 );

});

export default Experience_It
