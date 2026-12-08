import json,os,sys
ROOT='/Users/kareem/Desktop/Orca/Projects/osvanaa/.landing-builder/'
def blocks(t,items,keys):
    return [{"type":t,"settings":dict(zip(keys,i if isinstance(i,(list,tuple)) else [i]))} for i in items]
def hero(scheme,layout,eyebrow,heading,text,cta,img,alt,stats=(),note=None):
    s={"layout":layout,"color_scheme":scheme,"eyebrow":eyebrow,"heading":heading,"text":text,"cta_label":cta,"product_image_index":img,"image_alt":alt}
    if note: s["note"]=note
    d={"type":"petovaa-pl-hero","settings":s}
    if stats: d["blocks"]=blocks("stat",stats,["value","label"])
    return d
def it(scheme,pos,style,eyebrow,heading,text,cta,img,alt,bullets=()):
    d={"type":"petovaa-pl-image-text","settings":{"image_position":pos,"media_style":style,"color_scheme":scheme,"eyebrow":eyebrow,"heading":heading,"text":text,"cta_label":cta,"product_image_index":img,"image_alt":alt}}
    if bullets: d["blocks"]=blocks("bullet",bullets,["text"])
    return d
def feat(scheme,style,cols,eyebrow,heading,text,items):
    return {"type":"petovaa-pl-features","settings":{"style":style,"columns":str(cols),"color_scheme":scheme,"eyebrow":eyebrow,"heading":heading,"text":text},"blocks":blocks("feature",items,["icon","title","text"])}
def steps(scheme,layout,eyebrow,heading,items):
    return {"type":"petovaa-pl-steps","settings":{"layout":layout,"color_scheme":scheme,"eyebrow":eyebrow,"heading":heading},"blocks":blocks("step",items,["title","text"])}
def specs(scheme,layout,heading,rows,notes=(),foot="Specifications are provided by the manufacturer.",nh="Good to know"):
    return {"type":"petovaa-pl-specs","settings":{"layout":layout,"color_scheme":scheme,"specs_heading":heading,"footnote":foot,"notes_heading":nh},"blocks":blocks("spec",rows,["label","value"])+blocks("note",notes,["text"])}
def faq(fs,cs,heading,cta_heading,cta_text,cta_label,qa,prefix="",price=True,ship=True):
    b=[{"type":"faq","settings":{"question":q,"answer":"<p>"+a+"</p>"}} for q,a in qa]
    if ship: b.append({"type":"policies","settings":{"question":"Shipping and returns","answer":"Delivery details are in our {shipping_policy}, and return conditions are in our {refund_policy}.","shipping_label":"shipping policy","refund_label":"refund policy"}})
    return {"type":"petovaa-pl-faq-cta","settings":{"faq_scheme":fs,"faq_heading":heading,"cta_scheme":cs,"cta_heading":cta_heading,"cta_text":cta_text,"show_price":price,"price_prefix":prefix,"cta_label":cta_label},"blocks":b}
UGC={"type":"pl-ugc-videos","settings":{"color_scheme":"background-1"}}
REL={"from_default":"related-products"}
def write(handle,badge,benefits,sections):
    prog=json.load(open(ROOT+'progress.json'))['products'][handle]
    sp={"handle":handle,"suffix":prog['suffix'],"badge":badge,"benefits":benefits,"sections":sections+[REL]}
    json.dump(sp,open(ROOT+'specs/'+handle+'.json','w'),indent=2,ensure_ascii=False)
    print('spec written',handle)
