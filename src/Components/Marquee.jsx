import React from 'react'
import { motion } from 'framer-motion'

const Marquee = React.memo(() => {
  return (
    <div className='w-full max-w-[100vw] py-20 rounded-lg bg-amber-50 overflow-hidden'>
      <div className='text border-2 border-black flex whitespace-nowrap bg-orange-200 gap-10 overflow-hidden'>
         <motion.h1  
            initial={{ x: 0 }} 
            animate={{ x: "-100%" }} 
            transition={{ ease: "linear", repeat: Infinity, duration: 8 }}
            className='text-[12vw] sm:text-[15vw] will-change-transform leading-none font-zentry uppercase font-bold !text-orange-950 tracking-wide'
            style={{ 
              backfaceVisibility: 'hidden',
              perspective: 1000,
              transform: 'translateZ(0)'
            }}
         >
            Ethreal Beauty
         </motion.h1>
         <motion.h1 
            initial={{ x: 0 }} 
            animate={{ x: "-100%" }} 
            transition={{ ease: "linear", repeat: Infinity, duration: 8 }} 
            className='will-change-transform text-[12vw] sm:text-[15vw] leading-none font-zentry uppercase font-bold !text-orange-950 tracking-wide'
            style={{ 
              backfaceVisibility: 'hidden',
              perspective: 1000,
              transform: 'translateZ(0)'
            }}
         >
            Ethreal Beauty
         </motion.h1>
    </div>
    </div>
  )
});

export default Marquee;
