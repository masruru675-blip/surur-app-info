import subprocess
MODE_FONT=2
class error(Exception): pass
def compress(d,mode=2,**k):
    return subprocess.run(['node','-e',"const z=require('zlib'),b=[];process.stdin.on('data',c=>b.push(c)).on('end',()=>process.stdout.write(z.brotliCompressSync(Buffer.concat(b),{params:{[z.constants.BROTLI_PARAM_QUALITY]:11,[z.constants.BROTLI_PARAM_MODE]:2,[z.constants.BROTLI_PARAM_LGWIN]:22}})))"],input=bytes(d),stdout=subprocess.PIPE,check=True).stdout
def decompress(d):
    return subprocess.run(['node','-e',"const z=require('zlib'),b=[];process.stdin.on('data',c=>b.push(c)).on('end',()=>process.stdout.write(z.brotliDecompressSync(Buffer.concat(b))))"],input=bytes(d),stdout=subprocess.PIPE,check=True).stdout
