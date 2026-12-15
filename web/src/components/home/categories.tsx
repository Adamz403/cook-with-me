import { Link } from 'react-router';
import { Milk, Egg, Wheat, Droplets, Candy, Apple, Carrot, Fish, CookingPot, Sprout, FlaskConical, Nut, ArrowRight } from 'lucide-react';
import { categories } from '@/data/ingredients';
const icons=[Milk,Egg,Wheat,Droplets,Candy,Apple,Carrot,Fish,CookingPot,Sprout,FlaskConical,Nut];
export function Categories(){return <section className="category-section"><div className="section"><div className="section-heading"><div><span className="eyebrow">YOUR PANTRY, REIMAGINED</span><h2>A swap for every shelf.</h2></div><p>From everyday staples to the finishing touches.<br/>Find your ingredient’s home.</p></div><div className="category-grid">{categories.map((c,index)=>{const Icon=icons[index];return <Link to={`/ingredients?category=${encodeURIComponent(c)}`} key={c}><Icon size={27} strokeWidth={1.5}/><span>{c}</span><ArrowRight size={14}/></Link>;})}</div></div></section>;}
