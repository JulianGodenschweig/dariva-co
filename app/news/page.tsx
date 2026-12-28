"use client";
import "../review/review.css";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";
import DarivaPublicShell from "@/components/layout/DarivaPublicShell";
import { dbRequest } from "@/lib/supabase-browser";
type NewsPost={id:string;title:string;slug:string;excerpt:string|null;body_markdown:string;category:string;published_at:string|null;cover_image_path:string|null};
export default function NewsPage(){
 const [posts,setPosts]=useState<NewsPost[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [active,setActive]=useState<NewsPost|null>(null);
 useEffect(()=>{dbRequest<NewsPost[]>("news_posts?select=id,title,slug,excerpt,body_markdown,category,published_at,cover_image_path&status=eq.published&order=published_at.desc&limit=30",null).then(setPosts).catch(e=>setError(e instanceof Error?e.message:"Updates are temporarily unavailable.")).finally(()=>setLoading(false))},[]);
 return <DarivaPublicShell><main className="dr-route-page">
  <div className="dr-route-hero"><span className="dr-kicker">DARIVA NEWSROOM</span><h1>Stories, updates and <em>new opportunities.</em></h1><p>Updates published by Dariva's authorised team: programme announcements, community activities, partner news and learning opportunities.</p></div>
  {error&&<div className="dr-route-alert error">{error}</div>}
  {loading?<div className="dr-public-empty">Loading Dariva updates…</div>:posts.length===0?<div className="dr-public-empty"><b>No updates have been published yet.</b><br/>New stories and announcements will appear here when the Dariva team publishes them.</div>:
   <div className="dr-public-news-list">{posts.map(post=><article className="dr-public-article" key={post.id}>
    <div className="dr-listing-meta"><span className="dr-public-tag">{post.category}</span>{post.published_at&&<time><CalendarDays size={13}/> {new Date(post.published_at).toLocaleDateString("en-NA",{day:"numeric",month:"long",year:"numeric"})}</time>}</div>
    <h2>{post.title}</h2><p>{post.excerpt}</p><button className="dr-public-link" onClick={()=>setActive(post)}>Read update <ArrowUpRight size={15}/></button>
   </article>)}</div>}
  <section className="dr-news-bridge"><div><span className="dr-kicker">BE PART OF THE WORK</span><h2>Learning can lead to <em>opportunity.</em></h2><p>Explore employment, internship, volunteering, mentorship and skills-development opportunities published by participating partners.</p></div><a className="dr-button dr-button-primary" href="/opportunities">Explore opportunities <ArrowRight size={15}/></a></section>
 </main>
 {active&&<div className="dr-public-modal" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setActive(null)}}><article className="dr-public-modal-card" role="dialog" aria-modal="true" aria-labelledby="news-title"><button className="dr-public-modal-close" onClick={()=>setActive(null)} aria-label="Close article">×</button><span className="dr-public-tag">{active.category}</span><h2 id="news-title">{active.title}</h2>{active.published_at&&<time>{new Date(active.published_at).toLocaleDateString("en-NA",{day:"numeric",month:"long",year:"numeric"})}</time>}<div className="dr-public-article-body">{active.body_markdown.split(/\n\s*\n/).map((p,i)=><p key={i}>{p}</p>)}</div></article></div>}
 </DarivaPublicShell>;
}
