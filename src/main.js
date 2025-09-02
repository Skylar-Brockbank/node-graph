import './style.css'
import Window from './window'
import GraphUtils from './graph-utilities';

const anchor = document.querySelector('#anchor')

let screen = new Window();
let graphController = new GraphUtils();
screen.installAnchor(anchor)
screen.brush.fontStyle


//Graph Data

const data=JSON.stringify({
  nodes:[
    {name:"A"},
    {name:"B"},
    {name:"C"},
    {name:"D"},
    {name:"E"},
    {name:"F"},
    {name:"G"},
    {name:"H"},
  ],
  edges:[
    ["A","B"],
    ["A","C"],
    ["A","D"],
    ["B","D"],
    ["C","D"],
    ["D","E"],
    ["G","H"],
    ["E","F"],
    ["F","G"]
  ]
})
// const data=JSON.stringify({
//   nodes:[
//     {name:"A"},
//     {name:"B"},
//     {name:"C"},
//     {name:"D"},
//     {name:"E"},
//     {name:"F"},
//     {name:"G"},
//     {name:"H"},
//   ],
//   edges:[
//     "1,0,1,0,0,0,1",
//       "1,1,1,0,1,0",
//         "1,0,0,0,0",
//           "1,1,0,0",
//               "0,0",
//                 "0"
//   ].join("+")
// })

graphController.setGraph(data);




let gdata = graphController.getGraphData()



let center={x:250,y:250}


screen.setDimensions(500,500)



const randomColor=()=>{
  let vs=[]
  for(let i=0;i<3;i++){
    vs.push(Math.floor(Math.random()*155)+100)
  }
  return `rgb(${vs[0]}, ${vs[1]}, ${vs[2]})`
}
//replaced with connector to graph utility object
let pointList=[
  // {x:10,y:10},
  // {x:490,y:490}
]


let mousePosition={x:null,y:null}
let centerForce=0.01
let repelForce=500
let linkForce = 0.3
let labelOffset=10
let toolTipColor="white"
let toolTipStroke="rgb(42, 52, 73)"
let toolTip={pos:null,content:null}

const centerInput = document.getElementById("center");
const repelInput = document.getElementById("repel")
const linkInput = document.getElementById("link")

centerInput.value=centerForce;
repelInput.value=repelForce;
linkInput.value=linkForce;




screen.canvas.addEventListener("click",(e)=>{
  e.preventDefault()
  // pointList.push({x:e.offsetX,y:e.offsetY})
})
screen.canvas.addEventListener("mousemove",e=>{
  // const target = graphController.getMouseOver({x:e.offsetX,y:e.offsetY})
  // if(target){
  //   toolTip.pos={x:e.offsetX+labelOffset,y:e.offsetY+labelOffset}
  //   toolTip.content=target
  // }else{
  //   toolTip.pos=null
  //   toolTip.content=null
  // }
  mousePosition.x=e.offsetX
  mousePosition.y=e.offsetY
})
centerInput.addEventListener("change",e=>{
  centerForce=e.target.valueAsNumber
})
repelInput.addEventListener("change",e=>{
  repelForce=e.target.valueAsNumber
})
linkInput.addEventListener("change",e=>{
  linkForce=e.target.valueAsNumber
})

function updateMouse(){
  const target = graphController.getMouseOver(mousePosition)
  if(target){
    toolTip.pos={x:mousePosition.x+labelOffset,y:mousePosition.y+labelOffset}
    toolTip.content=target
  }else{
    toolTip.pos=null
    toolTip.content=null
  }
}

function updateElements(){
  //reset screen to base color
  screen.brush.fillStyle="rgb(42, 52, 73)"
  screen.brush.fillRect(0,0,screen.canvas.width,screen.canvas.height)


  //go throught the list of points to get the forces for each.
  for(let i in gdata.nodes){
    let forces=[]
    //get the distnace to the center to find the center force
    const cdist=graphController.getDistance(gdata.nodes[i].pos,center)
    forces.push(graphController.forceToward(gdata.nodes[i].pos,center,centerForce*cdist))
    //get the distance to all of the other points to do the repel force for all other points
    for(let j in gdata.nodes){
      if(j!=i){
        const dist = graphController.getDistance(gdata.nodes[i].pos,gdata.nodes[j].pos)
        forces.push(graphController.forceAway(gdata.nodes[i].pos,gdata.nodes[j].pos,Math.abs(repelForce/dist)))
      }
    }
    for(let x in gdata.nodes[i].connections){
      const linkTarget = gdata.nodes[i].connections[x]
      const targetAddress=(gdata.edges[linkTarget][1]==i)?gdata.edges[linkTarget][0]:gdata.edges[linkTarget][1]
      
      const ldist=graphController.getDistance(gdata.nodes[i].pos,gdata.nodes[targetAddress].pos)
      const testForce = graphController.forceToward(gdata.nodes[i].pos,gdata.nodes[targetAddress].pos,linkForce*ldist)
      // console.log("ta",targetAddress,"ldist",ldist,"force",testForce)
      forces.push(testForce)
    }
    //add up all of the forces and apply them to the position of the node
    const totalForce=graphController.sumCoords(forces);
    const newPos=graphController.addCoords(gdata.nodes[i].pos,totalForce)
    gdata.nodes[i].pos = newPos
  }

}
// function updateElements(){
//   //reset screen to base color
//   screen.brush.fillStyle="rgb(42, 52, 73)"
//   screen.brush.fillRect(0,0,screen.canvas.width,screen.canvas.height)


//   //go throught the list of points to get the forces for each.
//   for(let i in pointList){
//     let forces=[]
//     //get the distnace to the center to find the center force
//     const cdist=graphController.getDistance(pointList[i],center)
//     forces.push(graphController.forceToward(pointList[i],center,centerForce*cdist))

//     //get the distance to all of the other points to do the repel force for all other points
//     for(let j in pointList){
//       if(j!=i){
//         const dist = graphController.getDistance(pointList[i],pointList[j])
//         forces.push(graphController.forceAway(pointList[i],pointList[j],Math.abs(repelForce/dist)))
//       }
//     }

//     //add up all of the forces and apply them to the position of the node
//     const totalForce=graphController.sumCoords(forces);
//     const newPos=graphController.addCoords(pointList[i],totalForce)
//     pointList[i] = newPos
//   }

// }
// function drawElements(){
//   for(let i in pointList){
//     screen.drawCircle(pointList[i],`rgb(255, 100, 136)`)
//   }
// }
function drawToolTip(){
  if(toolTip.content!=null){
    screen.drawLabel(toolTip.pos,toolTip.content,toolTipColor,toolTipStroke)
  }
}
function drawElements(){
  //draws Edges
  for(let j in gdata.edges){
    const start = gdata.nodes[gdata.edges[j][0]].pos
    const end = gdata.nodes[gdata.edges[j][1]].pos
    screen.brush.beginPath()
    screen.brush.strokeStyle="White"
    screen.brush.moveTo(start.x,start.y)
    screen.brush.lineTo(end.x,end.y)
    screen.brush.stroke()
  }
  //draws nodes
  for(let i in gdata.nodes){
    screen.drawCircle(gdata.nodes[i].pos,`rgb(255, 100, 136)`)
  }
}


function animate(){
  updateElements()
  updateMouse()
  drawElements()
  drawToolTip()
  requestAnimationFrame(animate)
}
animate()