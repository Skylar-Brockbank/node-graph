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


graphController.setGraph(data);




let gdata = graphController.getGraphData()



let center={x:250,y:250}


screen.setDimensions(500,500)


let mousePosition={x:null,y:null}
let centerForce=0.01
let repelForce=100
let linkForce = 0.005
let labelOffset=10
let toolTipColor="white"
let toolTipStroke="rgb(42, 52, 73)"
let toolTip={pos:null,content:null}


let dragTarget=null

let infoTarget=false

let centerInput = document.getElementById("center");
let repelInput = document.getElementById("repel")
let linkInput = document.getElementById("link")
let nodeData = document.getElementById("node-data")
let nodeName = document.getElementById("node-name")
let nodeDescription = document.getElementById("node-description")
let nodeForm=document.getElementById("node-form");

centerInput.value=centerForce;
repelInput.value=repelForce;
linkInput.value=linkForce;


nodeForm.addEventListener("submit",e=>{
  e.preventDefault()
  console.log("submitted",e)
  graphController.nodes[infoTarget.index].name=nodeName.value;
  graphController.nodes[infoTarget.index].description=nodeDescription.value;
  console.log(graphController.nodes)
})
screen.canvas.addEventListener("contextmenu",e=>{
  e.preventDefault()
  console.log("right clicked!")
})
screen.canvas.addEventListener("mousedown",e=>{
  const temp = graphController.getMouseOver(mousePosition)
  if(temp){
    dragTarget=temp
  }
  infoTarget=temp
  drawInfoTarget()
})
screen.canvas.addEventListener("mouseup",e=>{
  dragTarget=null
})
screen.canvas.addEventListener("mousemove",e=>{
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
  if(dragTarget){
    graphController.nodes[dragTarget.index].pos=mousePosition
  }
  if(target){
    toolTip.pos={x:mousePosition.x+labelOffset,y:mousePosition.y+labelOffset}
    toolTip.content=target.name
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
function drawInfoTarget(){
  if(infoTarget==false){
    nodeData.style.display="none"
  }else{
    nodeData.style.display="block"
    nodeName.value=infoTarget.name
    nodeDescription.value=infoTarget.description;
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
  // drawInfoTarget()
  drawToolTip()
  requestAnimationFrame(animate)
}
animate()