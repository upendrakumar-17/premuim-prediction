import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, User, Activity, Cpu, Users, Cigarette, MapPin,
  Sparkles, ChevronRight, Loader2, AlertCircle, Lock
} from 'lucide-react';
import './App.css';

/* ── Animated neural canvas ── */
function NeuralCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext('2d');
    let W, H, nodes, id;
    const init = () => {
      W = c.width = window.innerWidth;
      H = c.height = window.innerHeight;
      nodes = Array.from({ length: 40 }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() * 2 + 1
      }));
    };
    init();
    window.addEventListener('resize', init);

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      });
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 140) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(56,189,248,${0.12 * (1 - d / 140)})`;
            ctx.lineWidth = .8;
            ctx.stroke();
          }
        }
      nodes.forEach(n => {
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56,189,248,0.35)'; ctx.fill();
      });
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', init); };
  }, []);
  return <canvas ref={ref} className="neural-canvas" />;
}

const FIELDS = [
  { label:'Client Age',       name:'age',      type:'number', ph:'Enter age',   icon:<User /> },
  { label:'Body Mass Index',  name:'bmi',      type:'number', ph:'Enter BMI',   icon:<Activity />, step:'.1' },
  { label:'Sex (Biological)', name:'sex',      type:'select', opts:[{v:'male',l:'Male'},{v:'female',l:'Female'}],      icon:<Cpu /> },
  { label:'Dependent Count',  name:'children', type:'number', ph:'Enter count', icon:<Users /> },
  { label:'Inhalation Habits',name:'smoker',   type:'select', opts:[{v:'no',l:'Non-Smoker'},{v:'yes',l:'Smoker'}],   icon:<Cigarette /> },
  { label:'Regional Sector',  name:'region',   type:'select', opts:[{v:'southwest',l:'Southwest'},{v:'southeast',l:'Southeast'},{v:'northwest',l:'Northwest'},{v:'northeast',l:'Northeast'}], icon:<MapPin /> },
];

const stagger = { hidden:{}, show:{ transition:{ staggerChildren:.07 } } };
const item = { hidden:{ opacity:0, y:18 }, show:{ opacity:1, y:0, transition:{ type:'spring', damping:18 } } };

export default function App() {
  const [form, setForm]       = useState({ age:'', sex:'male', bmi:'', children:'', smoker:'no', region:'southwest' });
  const [prediction, setP]    = useState(null);
  const [loading, setL]       = useState(false);
  const [error, setE]         = useState(null);
  const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async e => {
    e.preventDefault(); setL(true); setE(null); setP(null);
    try {
      const { data } = await axios.post(`${API}/predict`, {
        age:+form.age, sex:form.sex, bmi:+form.bmi,
        children:+form.children, smoker:form.smoker, region:form.region
      });
      setP(data.prediction);
    } catch { setE('Neural link interrupted. Check backend connection.'); }
    finally { setL(false); }
  };

  return (
    <>
      {/* Animated background */}
      <div className="bg-wrap">
        <NeuralCanvas />
        <div className="corner-lines" />

        {/* Floating glow dots */}
        {[
          { s:6, t:'15%', l:'10%', d:'0s' },
          { s:4, t:'65%', l:'8%',  d:'2s' },
          { s:8, t:'30%', l:'90%', d:'1s' },
          { s:5, t:'75%', l:'85%', d:'3s' },
          { s:4, t:'50%', l:'45%', d:'4s' },
        ].map((dot, i) => (
          <div key={i} className="glow-dot" style={{
            width:dot.s, height:dot.s, top:dot.t, left:dot.l,
            animationDelay:dot.d, animationDuration:`${6+i}s`
          }} />
        ))}
      </div>

      {/* Main shell */}
      <div className="shell">
        <motion.div
          className="card"
          initial={{ opacity:0, scale:.9, y:30 }}
          animate={{ opacity:1, scale:1, y:0 }}
          transition={{ duration:.7, ease:[.34,1.2,.64,1] }}
        >
          {/* Header */}
          <div className="card-header">
            <div className="brain-icon-wrap">
              <div className="brain-ring" />
              <div className="brain-ring" />
              <div className="brain-ring" />
              <div className="brain-circle">
                <Brain size={32} strokeWidth={1.5} />
              </div>
            </div>
            <h1 className="card-title">
              Insuarance <span className="title-highlight">Premium Prediction</span> Engine
            </h1>
            <p className="card-subtitle">Advanced Neural Predictive Analytics</p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit}>
            <motion.div
              className="form-grid"
              variants={stagger} initial="hidden" animate="show"
            >
              {FIELDS.map(({ label, name, type, ph, icon, step, opts }) => (
                <motion.div key={name} variants={item}>
                  <div className="field-label">{label}</div>
                  <div className="input-wrap">
                    <span className="field-icon">{icon}</span>
                    {type === 'select' ? (
                      <select name={name} value={form[name]} onChange={onChange} className="form-select">
                        {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                      </select>
                    ) : (
                      <input type={type} name={name} step={step} required
                        placeholder={ph} value={form[name]} onChange={onChange}
                        className="form-input" />
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <motion.button
              type="submit" disabled={loading} className="submit-btn"
              whileHover={{ scale:1.02 }} whileTap={{ scale:.97 }}
              initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}
              transition={{ delay:.5 }}
            >
              <div className="btn-shimmer" />
              {loading ? (
                <>Syncing Neural Net...</>
              ) : (
                <>
                  <Sparkles size={20} />
                  Process Prediction
                  <div className="btn-arrow"><ChevronRight size={16} /></div>
                </>
              )}
            </motion.button>
          </form>

          {/* Orbital rings at bottom */}
          <div className="orbit-wrap">
            <div className="orbit" />
            <div className="orbit" />
            <div className="orbit" />
            <div className="orbit-glow" />
          </div>

          {/* Result / Error */}
          <AnimatePresence>
            {error && (
              <motion.div className="error-box"
                initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }}>
                <AlertCircle size={16} />{error}
              </motion.div>
            )}
            {prediction !== null && (
              <motion.div className="result-box"
                initial={{ opacity:0, scale:.85 }} animate={{ opacity:1, scale:1 }}
                transition={{ type:'spring', damping:12 }}>
                <div className="result-label">Computed Annual Premium</div>
                <div className="result-value">
                  {prediction.toLocaleString('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
