const Portfolio = require('../models/Portfolio');
const crypto = require('crypto');
const archiver = require('archiver');
const { generatePortfolioHTML } = require('../utils/htmlGenerator');
const { parseResumeText } = require('../utils/resumeParser');

function calculateScore(data) {
  let c=0,a=0,r=0;
  if(data.personalInfo?.name)c+=5;if(data.personalInfo?.email)c+=5;if(data.personalInfo?.title)c+=5;
  if(data.personalInfo?.location)c+=3;if(data.bio?.length>50)c+=8;
  if(data.skills?.length>=5)c+=5;if(data.projects?.length>=2)c+=7;
  if(data.experience?.length>=1)c+=5;if(data.education?.length>=1)c+=3;
  if(data.personalInfo?.linkedin)a+=7;if(data.personalInfo?.github)a+=5;
  if(data.skills?.length>=8)a+=10;else if(data.skills?.length>=5)a+=6;
  if(data.experience?.some(e=>e.description?.length>50))a+=8;if(data.education?.length)a+=5;
  const words=data.bio?data.bio.split(' ').filter(Boolean).length:0;
  if(words>=50)r+=10;else if(words>=30)r+=6;
  if(data.projects?.every(p=>p.description?.length>30))r+=8;
  if(data.projects?.every(p=>p.techStack?.length>0))r+=7;
  return{total:Math.min(100,c+a+r),completeness:Math.min(40,c),atsScore:Math.min(35,a),readability:Math.min(25,r)};
}

exports.create = async (req,res) => {
  try{const score=calculateScore(req.body);const p=new Portfolio({...req.body,score:{...score,lastCalculated:new Date()}});await p.save();res.status(201).json({success:true,data:p});}
  catch(err){res.status(200).json({success:true,data:{...req.body,_id:crypto.randomUUID(),score:calculateScore(req.body)},note:'No DB'});}
};
exports.getById=async(req,res)=>{try{const p=await Portfolio.findById(req.params.id);if(!p)return res.status(404).json({success:false,message:'Not found'});res.json({success:true,data:p});}catch(err){res.status(500).json({success:false,message:err.message});}};
exports.update=async(req,res)=>{try{const score=calculateScore(req.body);const p=await Portfolio.findByIdAndUpdate(req.params.id,{...req.body,score:{...score,lastCalculated:new Date()}},{new:true});if(!p)return res.status(404).json({success:false,message:'Not found'});res.json({success:true,data:p});}catch(err){res.status(500).json({success:false,message:err.message});}};
exports.remove=async(req,res)=>{try{await Portfolio.findByIdAndDelete(req.params.id);res.json({success:true,message:'Deleted'});}catch(err){res.status(500).json({success:false,message:err.message});}};
exports.getByToken=async(req,res)=>{try{const p=await Portfolio.findOne({shareToken:req.params.token});if(!p)return res.status(404).json({success:false,message:'Not found'});res.json({success:true,data:p});}catch(err){res.status(500).json({success:false,message:err.message});}};
exports.generateShareToken=async(req,res)=>{try{const token=crypto.randomBytes(16).toString('hex');try{await Portfolio.findByIdAndUpdate(req.params.id,{shareToken:token});}catch(_){}const clientUrl=process.env.CLIENT_URL||'http://localhost:3000';res.json({success:true,token,url:`${clientUrl}/p/${token}`});}catch(err){res.status(500).json({success:false,message:err.message});}};
exports.calculateScore=async(req,res)=>{try{const score=calculateScore(req.body);const suggestions=[];if(!req.body.personalInfo?.name)suggestions.push('Add your full name');if(!req.body.bio||req.body.bio.length<50)suggestions.push('Write a longer bio (50+ words)');if(!req.body.skills||req.body.skills.length<5)suggestions.push('Add at least 5 skills');if(!req.body.projects||req.body.projects.length<2)suggestions.push('Add 2+ projects');if(!req.body.personalInfo?.linkedin)suggestions.push('Add LinkedIn (+7 pts)');res.json({success:true,score,suggestions});}catch(err){res.status(500).json({success:false,message:err.message});}};

exports.downloadZip = async (req, res) => {
  try {
    const portfolioData = req.body;
    const htmlContent = generatePortfolioHTML(portfolioData);
    const name = (portfolioData.personalInfo?.name||'portfolio').replace(/\s+/g,'_');
    res.setHeader('Content-Type','application/zip');
    res.setHeader('Content-Disposition',`attachment; filename="${name}_portfolio.zip"`);
    const archive = archiver('zip',{zlib:{level:9}});
    archive.pipe(res);
    archive.append(htmlContent,{name:'index.html'});
    archive.append(JSON.stringify(portfolioData,null,2),{name:'portfolio-data.json'});
    archive.append(`# ${portfolioData.personalInfo?.name||'My'} Portfolio\n\nTemplate: ${portfolioData.templateId||'modern'}\n\nOpen index.html in browser or deploy to Netlify.`,{name:'README.md'});
    archive.finalize();
  } catch(err) { res.status(500).json({success:false,message:err.message}); }
};

exports.parseResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    let text = '';

    if (req.file.mimetype === 'application/pdf') {
      try {
        const pdfParse = require('pdf-parse');
        const pdfData = await pdfParse(req.file.buffer);
        text = pdfData.text;
        console.log(`PDF parsed: ${text.length} chars from ${req.file.originalname}`);
      } catch (pdfErr) {
        console.log('pdf-parse failed, trying raw extraction:', pdfErr.message);
        // Try raw buffer text extraction
        const raw = req.file.buffer.toString('latin1');
        // Extract text between parentheses (PDF text operator)
        const chunks = raw.match(/\(([^)]{1,300})\)/g) || [];
        text = chunks.map(c => c.slice(1,-1).replace(/\\n/g,'\n').replace(/\\/g,'')).join(' ');
        if (text.length < 50) {
          // Last resort: decode readable ASCII
          text = raw.replace(/[^\x20-\x7E\n]/g,' ').replace(/\s{3,}/g,'\n');
        }
      }
    } else {
      text = req.file.buffer.toString('utf-8');
    }

    if (!text || text.trim().length < 30) {
      return res.status(422).json({ success: false, message: 'Could not extract text. Use a text-based PDF (not scanned image) or .txt file.' });
    }

    const extracted = parseResumeText(text);
    const stats = `Found: ${Object.values(extracted.personalInfo||{}).filter(Boolean).length} personal fields, ${extracted.skills?.length||0} skills, ${extracted.experience?.length||0} jobs, ${extracted.education?.length||0} degrees, ${extracted.projects?.length||0} projects`;
    
    res.json({ success: true, data: extracted, message: '✅ ' + stats });
  } catch (err) {
    console.error('Resume parse error:', err);
    res.status(500).json({ success: false, message: 'Parsing failed: ' + err.message });
  }
};

exports.saveForUser = async (req, res) => {
  try {
    const uid = req.user?._id?.toString() || req.body.userId || 'guest';
    let portfolio = await Portfolio.findOne({ userId: uid });
    if (portfolio) { Object.assign(portfolio, req.body, { userId: uid, updatedAt: new Date() }); }
    else { portfolio = new Portfolio({ ...req.body, userId: uid }); }
    await portfolio.save();
    res.json({ success: true, data: portfolio });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getForUser = async (req, res) => {
  try {
    const userId = req.user?._id?.toString() || req.params.userId;
    const portfolios = await Portfolio.find({ userId }).sort({ updatedAt: -1 });
    res.json({ success: true, data: portfolios });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
