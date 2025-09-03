export default class GraphUtils{
  constructor(){
    this.nodes=[]
    this.edges=[]
  }
  setGraph(input){
  const data = JSON.parse(input)
    this.nodes=data.nodes
    for(let x in this.nodes){
      // The following section is redundant if connections.length is available
      // if(this.nodes[x].count==undefined){
      //   this.nodes[x].count=0
      // }
      if(this.nodes[x].connections==undefined){
        this.nodes[x].connections=[]
      }
      if(this.nodes[x].description==undefined){
        this.nodes[x].description=""
      }
      if(this.nodes[x].pos==undefined){
        this.nodes[x].pos={x:x,y:1}
      }
    }
    //text to edges will be replaced with prepare edges for data organization
    // this.textToEdges(data.edges)
    this.prepareEdges(data)
  }
  textToEdges(input){
    const lines = input.split("+");
    const expandedLines=lines.map(i=>{
      return this.prependString(i);
    })
    const grid=expandedLines.map(e=>{
      return e.split(",").map(f=>{
        return parseInt(f)
      })
    })
    for(let y in grid){
      for(let x in grid[y]){
        if(grid[y][x]){
          const eindex=this.edges.length
          this.edges.push([y,x])

          this.nodes[y].connections.push(eindex)
          this.nodes[x].connections.push(eindex)
        }
      }
    }
  }
  prepareEdges(input){
    let edgeDict={}
    for(let i in input.nodes){
      edgeDict[input.nodes[i].name]=i;
    }
    for(let j in input.edges){
      const node1=edgeDict[input.edges[j][0]];
      const node2=edgeDict[input.edges[j][1]];
      const query1=(!this.edges.includes([node1,node2]))
      const query2=(!this.edges.includes([node2,node1]))
      if(query1&&query2){
        const eindex=this.edges.length
        this.edges.push([node1,node2])
        this.nodes[node1].connections.push(eindex)
        this.nodes[node2].connections.push(eindex)
      }
    }

  }
  prependString(string){
    const broken=string.split(",")
    const prefix=this.nodes.length-broken.length;
    let output=string;
    for(let i =0;i<prefix;i++){
      output="0,"+output;
    }
    return output;
  }
  connectionQtyOrder(){
    let output=[]
    let phase1=this.nodes.map((e,i)=>{
      return {
        nodeList:i,
        count:e.connections.length
      }
    })
    while(phase1.length>1){
      let address=0
      let score=phase1[address].count;
      for(let x in phase1){
        if(phase1[x].count>score){
          address=x;
          score=phase1[x].count;
        }
      }
      output.push(phase1[address])
      phase1=[...phase1.slice(0,address),...phase1.slice(parseInt(address)+1)]
    }
    output.push(phase1[0])
    return output
  }

  //force functions
  getDistance(coord1,coord2){
    const dx=coord1.x-coord2.x;
    const dy=coord1.y-coord2.y;
    const Asq=Math.pow(dx,2)
    const Bsq=Math.pow(dy,2)
    const C=Math.pow(Asq+Bsq,0.5);
    return C
  }
  forceToward(origin,dest,magnitude){
    const dist=this.getDistance(origin,dest);
    const scale=magnitude/dist;
    const scaledx=scale*(dest.x-origin.x)
    const scaledy=scale*(dest.y-origin.y)
    return({x:scaledx,y:scaledy})
  }
  forceAway(origin,ref,magnitude){
    const dist=this.getDistance(origin,ref);
    const scale=magnitude/dist;
    const scaledx=scale*(origin.x-ref.x)
    const scaledy=scale*(origin.y-ref.y)
    return({x:scaledx,y:scaledy})
  }
  addCoords(c1,c2){
    const x=parseFloat(c1.x)+parseFloat(c2.x)
    const y=parseFloat(c1.y)+parseFloat(c2.y)
    return({x:x,y:y})
  }
  differenceCoords(c1,c2){
    const x=parseFloat(c1.x)-parseFloat(c2.x)
    const y=parseFloat(c1.y)-parseFloat(c2.y)
    return({x:x,y:y})
  }
  scaleCoords(coord,scale){
    return({x:coord.x*scale,y:coord.y*scale})
  }
  sumCoords(coordArray){
    let x=0
    let y=0
    for(let i in coordArray){
      x+=coordArray[i].x
      y+=coordArray[i].y
    }
    return {x:x,y:y}
  }
  getGraphData(){
    return {nodes:this.nodes,edges:this.edges}
  }
  getMouseOver(mPos){
    let output=false
    for(let i in this.nodes){
      const dist = this.getDistance(mPos,this.nodes[i].pos)
      if(dist<=5){
        output = {name:this.nodes[i].name,index:i,description:this.nodes[i].description}
      }
    }
    return output
  }
}

// const test = new GraphUtils();
// const data=JSON.stringify({
//   nodes:[
//     {name:"a"},
//     {name:"b",count:0},
//     {name:"c",count:0},
//     {name:"d",count:0},
//     {name:"e",count:0},
//   ],
//   edges:"1,0,0,1+0,1,1+0,1+1"
// })
// test.setGraph(data)
// console.log("output",test.connectionQtyOrder())
// // console.log(test.nodes)

// //Force Function Tests
// const coord1={x:10,y:20}
// const coord2={x:20,y:30}
// console.log("initial distance",test.getDistance(coord1,coord2))
// const force1 = test.forceToward(coord1,coord2,0.1)
// console.log("force1",force1)
// let updatedcoord1=test.addCoords(coord1,force1)
// // console.log("new distance",test.getDistance(updatedcoord1,coord2))
// for(let i=0;i<100;i++){
//   updatedcoord1=test.addCoords(updatedcoord1,force1)
//   console.log("new distance",test.getDistance(updatedcoord1,coord2))
// }
