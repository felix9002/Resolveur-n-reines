'use strict';

// Q(i,j) : une reine est placée à la ligne i et à la colonne j.
function variable(i,j,n){return i*n+j+1;}

// « Au plus une » parmi A, B, ... : pour chaque paire, ¬A ∨ ¬B.
function addAtMostOne(clauses,vars){
  for(let a=0;a<vars.length;a++) for(let b=a+1;b<vars.length;b++) clauses.push([-vars[a],-vars[b]]);
}

// Construit la formule en forme normale conjonctive (CNF).
function buildCNF(n){
  const clauses=[];
  // Lignes : au moins une reine (grande clause) et au plus une (clauses binaires).
  for(let i=0;i<n;i++){
    const row=[];for(let j=0;j<n;j++)row.push(variable(i,j,n));
    clauses.push(row);addAtMostOne(clauses,row);
  }
  // Colonnes : au plus une reine par colonne.
  for(let j=0;j<n;j++){const col=[];for(let i=0;i<n;i++)col.push(variable(i,j,n));addAtMostOne(clauses,col);}
  // Diagonales : même différence i-j ou même somme i+j.
  const diagonals=new Map();
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const v=variable(i,j,n);
    for(const key of [`d:${i-j}`,`a:${i+j}`]){
      if(!diagonals.has(key))diagonals.set(key,[]);
      diagonals.get(key).push(v);
    }
  }
  for(const cells of diagonals.values())addAtMostOne(clauses,cells);
  return clauses;
}

// Propagation unitaire : une clause avec un seul littéral non affecté impose sa valeur.
function unitPropagation(clauses,assignment){
  let changed=true;
  while(changed){
    changed=false;
    for(const clause of clauses){
      let satisfied=false,remaining=0,last=0;
      for(const lit of clause){
        const val=assignment[Math.abs(lit)];
        if((lit>0&&val===1)||(lit<0&&val===-1)){satisfied=true;break;}
        if(val===0){remaining++;last=lit;}
      }
      if(satisfied)continue;
      if(remaining===0)return false;
      if(remaining===1){
        const v=Math.abs(last),required=last>0?1:-1;
        if(assignment[v]!==0&&assignment[v]!==required)return false;
        if(assignment[v]===0){assignment[v]=required;changed=true;}
      }
    }
  }
  return true;
}

// DPLL : propagation, choix dans une clause non satisfaite la plus courte, branchement.
function dpll(clauses,assignment){
  if(!unitPropagation(clauses,assignment))return null;
  let best=null,bestLength=Infinity;
  for(const clause of clauses){
    let sat=false;const remaining=[];
    for(const lit of clause){
      const val=assignment[Math.abs(lit)];
      if((lit>0&&val===1)||(lit<0&&val===-1)){sat=true;break;}
      if(val===0)remaining.push(lit);
    }
    if(!sat){
      if(remaining.length===0)return null;
      if(remaining.length<bestLength){best=remaining;bestLength=remaining.length;if(bestLength===1)break;}
    }
  }
  if(best===null)return assignment;
  const lit=best[0],v=Math.abs(lit),preferred=lit>0?1:-1;
  for(const value of [preferred,-preferred]){
    const next=assignment.slice();next[v]=value;
    const result=dpll(clauses,next);if(result!==null)return result;
  }
  return null;
}

function solveQueens(n){
  const model=dpll(buildCNF(n),new Int8Array(n*n+1));
  if(model===null)return null;
  const solution=[];
  for(let i=0;i<n;i++){
    const cols=[];for(let j=0;j<n;j++)if(model[variable(i,j,n)]===1)cols.push(j);
    if(cols.length!==1)throw new Error('Modèle SAT invalide pour une ligne.');
    solution.push(cols[0]);
  }
  return solution;
}

function renderBoard(solution){
  const n=solution.length,board=document.getElementById('board');
  board.className='board';board.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;board.replaceChildren();
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const cell=document.createElement('div');cell.className=`square ${(i+j)%2===0?'light':'dark'}`;
    if(solution[i]===j){const queen=document.createElement('span');queen.textContent='♛';queen.setAttribute('aria-label','Reine');cell.appendChild(queen);}
    board.appendChild(cell);
  }
  document.getElementById('board-label').textContent=`${n} × ${n} · ${n} reines`;
}
function status(message,type=''){const el=document.getElementById('status');el.textContent=message;el.className=type;}

document.getElementById('solve').addEventListener('click',()=>{
  const n=Number.parseInt(document.getElementById('size').value,10);
  if(!Number.isInteger(n)||n<1||n>30){status('Saisissez un entier entre 1 et 30.','error');return;}
  const button=document.getElementById('solve');button.disabled=true;status('Construction de la CNF et recherche SAT…');
  // Laisse le navigateur afficher le message avant de lancer DPLL.
  setTimeout(()=>{
    try{
      const solution=solveQueens(n);
      if(solution===null){
        const board=document.getElementById('board');board.className='placeholder';board.textContent='Aucune configuration ne satisfait les contraintes.';
        document.getElementById('board-label').textContent='Instance insatisfaisable';status(`Aucune solution pour n = ${n}.`,'error');
      }else{renderBoard(solution);status(`Solution trouvée pour n = ${n} !`,'success');}
    }catch(error){status(`Erreur : ${error.message}`,'error');}
    finally{button.disabled=false;}
  },20);
});
document.getElementById('clear').addEventListener('click',()=>{
  const board=document.getElementById('board');board.className='placeholder';board.textContent="L'échiquier apparaîtra ici.";
  document.getElementById('board-label').textContent='Aucune solution affichée';status('Choisissez n puis cliquez sur « Résoudre ».');
});
