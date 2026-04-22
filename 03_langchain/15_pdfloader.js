import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

async function loader(){
    const l=new PDFLoader("./data/1.pdf");
    const docs=await l.load();
}