import { motion } from 'motion/react';
import { Github, Linkedin, Twitter, Send, MessageCircle } from 'lucide-react';

export default function AboutSection() {
  const socials = [
    { name: 'GitHub', link: 'https://github.com/harissfx', icon: Github },
    { name: 'LinkedIn', link: 'https://linkedin.com/in/haris-syc', icon: Linkedin },
    { name: 'X', link: 'https://x.com/HarisSfx', icon: Twitter },
    { name: 'WhatsApp', link: 'https://wa.me/6285124014109', icon: MessageCircle },
    { name: 'Telegram', link: 'https://t.me/HanzOfc', icon: Send },
  ];

  const socialContainerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const socialItemVariants = {
    hidden: { y: 30, scale: 0.5, opacity: 0 },
    show: {
      y: 0,
      scale: 1,
      opacity: 1,
      transition: {
        type: 'spring',
        bounce: 0.4,
        duration: 0.6,
      },
    },
  };

  // warnanya sama dengan yang dipakai banner untuk tiap bidang
  const skillGroups = [
    { title: 'PCB & Elektronika', color: '#d4ff00', items: ['EasyEDA', 'KiCad', 'ESP32 / ESP8266', 'Arduino'] },
    { title: 'Desain 3D', color: '#ffb84d', items: ['FreeCAD', 'Fusion 360', 'Blender', '3D Printing'] },
    { title: 'Web', color: '#7ee8ff', items: ['React / Next.js', 'Node.js', 'REST API', 'Dashboard IoT'] },
    { title: 'App', color: '#ff8fab', items: ['Android', 'Flutter', 'MIT App Inventor'] },
  ];

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const skillVariants = {
    hidden: { y: 60, scale: 0.5 },
    show: {
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        bounce: 0.4,
        duration: 0.6,
      },
    },
  };

  return (
    <section
      id="about"
      className="py-20 md:py-28 px-4 md:px-8 xl:px-12 bg-brutal-dark text-brutal-bg relative overflow-visible"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-16 items-start">
        {/* Left Column */}
        <motion.div
          initial={{ y: 30 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{
            type: 'spring',
            duration: 0.8,
            bounce: 0.2,
          }}
          className="lg:col-span-6 flex flex-col justify-start"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-8 border-b-3 border-white/20 pb-4 inline-block tracking-tight text-white select-none">
            TENTANG <br />
            <span className="outline-text-white uppercase font-black">
              SAYA
            </span>
          </h2>

          <div className="font-mono text-sm sm:text-base leading-relaxed text-slate-300 gap-6 flex flex-col max-w-xl select-none">
            <p>
              Saya adalah seseorang yang suka bereksperimen, mengeksplorasi teknologi, dan mengubah ide-ide di kepala menjadi sesuatu yang nyata. Bagi saya, selalu ada hal menarik untuk dicoba, entah itu membuat perangkat elektronik, merakit proyek IoT, atau menciptakan sesuatu yang belum pernah saya buat sebelumnya.
            </p>

            <p>
              Saya senang bermain di antara hardware dan software. Mulai dari merancang PCB, mendesain casing 3D, mengutak-atik ESP32, hingga mengembangkan aplikasi dan web untuk menghubungkan semuanya menjadi satu sistem yang bisa bekerja.
            </p>

            <p>
              Tidak semua eksperimen berakhir sesuai rencana. Ada rangkaian yang gagal, kode yang bikin pusing, sampai proyek yang harus dibongkar dan dimulai lagi. Tapi justru proses trial and error itulah yang membuat kegiatan ini menyenangkan. Karena terkadang, penemuan terbaik datang dari hal-hal yang awalnya cuma iseng dicoba.
            </p>

            <p>
              Buat saya, menjadi maker bukan sekadar tentang membuat sesuatu, tetapi tentang rasa penasaran untuk terus mencoba, belajar, dan menciptakan hal baru. Always curious, always building.
            </p>
          </div>

          <motion.h3
            initial={{ y: 20 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{
              type: 'spring',
              stiffness: 100,
            }}
            className="font-mono text-xs text-brutal-yellow font-black uppercase tracking-wider mt-10 mb-5 select-none"
          >
            // TERHUBUNG DENGAN SAYA
          </motion.h3>

          <motion.div
            variants={socialContainerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="flex gap-3.5"
          >
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <motion.a
                  key={social.name}
                  href={social.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  variants={socialItemVariants}
                  whileHover={{
                    scale: 1.1,
                    rotate: -6,
                    backgroundColor: '#d4ff00',
                    color: '#111111',
                    boxShadow: '4px 4px 0px 0px #d4ff00',
                  }}
                  whileTap={{ scale: 0.9 }}
                  className="w-12 h-12 flex items-center justify-center border-2 border-brutal-yellow text-brutal-yellow transition-colors duration-200 select-none cursor-pointer"
                >
                  <Icon size={20} strokeWidth={2.5} />
                </motion.a>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Right Column */}
        <div className="lg:col-span-6 flex flex-col justify-start py-4 overflow-visible">
          <motion.h3
            initial={{ y: 20 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{
              type: 'spring',
              stiffness: 100,
            }}
            className="font-mono text-xs text-brutal-yellow font-black uppercase tracking-wider mb-6 select-none"
          >
            // SKILLSET UTAMA
          </motion.h3>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{
              once: true,
              amount: 0.1,
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-visible"
          >
            {skillGroups.map((group) => (
              <motion.div
                key={group.title}
                variants={skillVariants}
                className="border-2 p-4 select-none"
                style={{ borderColor: group.color, boxShadow: `5px 5px 0 0 ${group.color}` }}
              >
                <h4 className="font-black text-lg mb-3" style={{ color: group.color }}>
                  {group.title}
                </h4>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li key={item} className="bg-white/10 text-white px-2.5 py-1 font-mono text-xs font-bold">
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
