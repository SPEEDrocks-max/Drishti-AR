import React from 'react'

const About = () => {
  return (
   
    <div className='w-full max-w-[100vw] h-full p-4 sm:p-8 md:p-12 lg:p-20 bg-neutral-100 rounded-tl-3xl rounded-tr-3xl text-black overflow-hidden' id='about'>
      <h1 className='font-robert-medium text-sm sm:text-base md:text-[3vw] leading-tight sm:leading-[4.5vw] text-black tracking-tight'>Drishti (Sanskrit: दृष्टि) means 'vision' or 'sight'. Our mission is to give every Indian a new way to see and connect with the incredible history that surrounds us. We are dedicated to bridging the gap between our rich past and our digital future, making heritage accessible, engaging, and unforgettable.</h1>
      <div className='w-full border-t-[2px] mt-10 sm:mt-16 md:mt-20 border-black'>
        <div className='w-full sm:w-3/4 md:w-1/2 pt-6 sm:pt-8 md:pt-10'>
        <h1 className='text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl mb-4 sm:mb-6 md:mb-8'>Our Approach : </h1>
        </div>
      <div className='text-2xl font-circular-web pt-2 mb-10 '> Our app transforms your smartphone into a time machine. By pointing your camera at a loaction, Drishti resurrects its world right before your eyes. You can:
</div>
<h2 className=' text-xl p-2'>🏛️ See Ruins Rebuilt</h2>

<h2 className='text-xl p-2'> ⚔️ Relive History</h2>

<h2 className='text-xl p-2'> 🏺 Interact with Artifacts</h2>

< h2 className='text-xl p-2'> 📜 Hear the Legends</h2>
      </div>
    </div>
    

  )
}

export default About
