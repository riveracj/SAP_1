// SAP-1 Simulator - Main JavaScript File
// Contains core simulation logic and timing cycle management

// Memory data array - stores 16 memory locations with address and instruction pairs
var memoryData = [
    {"address": "0000","instruction": "00001111"},{"address": "0001","instruction": "00011110"},{"address": "0010","instruction": "00101010"},{"address": "0011","instruction": "11100000"},{"address": "0100","instruction": "11110000"},{"address": "0101","instruction": "00000001"},{"address": "0110","instruction": "11100000"},{"address": "0111","instruction": "11110000"},{"address": "1000","instruction": "00001111"},{"address": "1001","instruction": "00011110"},{"address": "1010","instruction": "11100000"},{"address": "1011","instruction": "11110000"},{"address": "1100","instruction": "00000101"},{"address": "1101","instruction": "00000001"},{"address": "1110","instruction": "11100000"},{"address": "1111","instruction": "11110000"}
];

// Opcode definitions for SAP-1 instruction set
var opcodeObj = (window.SAP1_CONFIG && window.SAP1_CONFIG.opcodeMap) ? window.SAP1_CONFIG.opcodeMap : {'LDA':'0000', 'ADD':'0001', 'SUB':'0010', 'OUT':'1110', 'HLT':'1111'};

// Timing and execution variables
var tCycle = -1;        // Current timing cycle (T0-T5)
var pcounter = 0;       // Program counter value
var pc = "";            // Program counter binary string

// Accumulator and B register variables
var accumBin = ""; var accumDec = 0;  // Accumulator (binary and decimal)
var bRegBin = ""; var bRegDec = 0;    // B register (binary and decimal)

// Execution state flags
var isHalted = false; var isAutoPlay = false; var isStopped = false;

// Memory arrays
let memory = new Array(16); let dataMemory = new Array(16); let addressArray = new Array(16);

// Instruction processing variables
let instruction = ""; let opcode = ""; let opcodekey = ""; let address = ""; let operandAddress = "";

// Control signal and data flow arrays
let arrCON = []; let arrDIV = []; let arrDestSource = [];
let newAddressInstruction = {};

// SAP-1 component objects
let objPC = new ProgramCounterClass("0000");
let objMAR = new MemoryAddressRegisterClass("XXXX");
let objROM = new MemoryClass("XXXXXXXX");
let objRAM = new RAMClass("XXXXXXXX");
let objIR = new InstructionRegisterClass("XXXXXXXX");
let objInputReg = new InputRegisterClass("XXXXXXXX");
let objCU = new ControlUnitClass("XXXX");
let objBUS = new BUSClass("XXXXXXXX");
let objAx = new ARegisterClass("0000");
let objALU = new ArithmeticLogicalUnitClass("XXXX");
let objBx = new BRegisterClass("XXXXXXXX");
let objOut = new OutputRegisterClass("XXXXXXXX");
let objDisp = new BinaryDisplayClass("XXXX");



// Initialize SAP-1 simulator on document ready
$(document).ready(function () {
  // Set initial button states
  $('#btnPrev').prop('disabled', tCycle <= 0 && pcounter === 0);
  
  // Load memory table with initial data
  fnLoadMemoryTable(memoryData);

  // Load architecture and initialize opcode labels
  // Subcontent loader removed; architecture is embedded in modern UI.
  
  // Initialize opcode labels directly (architecture is now embedded)
  fnManageOpCodeLabels(opcodeObj);

  $(".opcode-binary-input").on('keypress', function (e) {
    const char = String.fromCharCode(e.which);
    if (char !== '0' && char !== '1') {
      e.preventDefault();
    }
  });

  $('#tmpMemoryTable').on('keypress', '.editable-instruction', function (e) {
    const char = String.fromCharCode(e.which);
    const isBinary = char === '0' || char === '1';
    const $this = $(this);
    let currentText = $(this).text();

        
    let selection = window.getSelection();
    if(selection.rangeCount > 0) currentText = fnManageSelection(selection, currentText, $this);

    if (!isBinary || currentText > 8) {
      e.preventDefault();
    }
  });

  $('#tmpMemoryTable').on('keydown', '.editable-instruction', function (e) {
  if (e.key === 'Enter') {
    e.preventDefault();

    const $currentCell = $(this);
    const $currentRow = $currentCell.closest('tr');
    const $currentRowTd = $currentRow.find('td');
    const $nextRow = $currentRow.next('tr');
    let val = $currentCell.text().trim();

    if (val === '') {
      $currentRowTd.addClass('invalid-instruction');
    } else {
      $currentRowTd.removeClass('invalid-instruction');
      if (val.length < 8) {
        val = val.padStart(8, '0');
        $currentCell.text(val);
      }
    }


    if ($nextRow.length) {
      const $nextCell = $nextRow.find('.editable-instruction').first();
      $nextCell.focus();

      const el = $nextCell.get(0);
      if (window.getSelection && document.createRange) {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } else {
      $currentCell.blur();
    }
  }
});

      
  
  $(".btn-save-opcode").on('click', function (e) {
    e.preventDefault();
    let selectedOpcode = $(this).data("opcode");
    let inputOpcode = $(`#inp${selectedOpcode}`).val();

    if (!/^[01]+$/.test(inputOpcode)) {
      errorAlertPopup("Error", "Opcode must be a binary value.");
      return;
    }

    if (inputOpcode.length < 4) {
        inputOpcode = inputOpcode.padStart(4, "0");
        $(`#inp${selectedOpcode}`).val(inputOpcode);
    }

    opcodeObj[selectedOpcode] = inputOpcode;
    successAlertPopup("Saved", `Saved ${selectedOpcode} = ${inputOpcode}`, 1500);
  });

  $('#mdEditMemoryForm').on('show.bs.modal', function () {
    $(this).removeAttr('aria-hidden');
      Object.keys(opcodeObj).forEach(opcode => {
        $(`#inp${opcode}`).val(opcodeObj[opcode]);
      });
      fnLoadTempMemoryTable(memoryData);

  });

  $('#mdEditMemoryForm').on('hidden.bs.modal', function () {
    $(this).attr('aria-hidden', 'true');
    fnLoadMemoryTable(memoryData);
    $('#inpTextFile').val('');
    fnManageOpCodeLabels(opcodeObj);
  });

  $("#btnUpdateMemory").on('click', function (e) {
    e.preventDefault();
    if(validateMemoryTable()) {
      confirmSubmission("Confirm Submission", "Are you sure you want to Update Memory?", function () {
      memoryData = [];
      $('#tmpMemoryTable tbody tr').each(function () {
        const address = $(this).find('td').eq(0).text().trim();
        const instruction = $(this).find('td').eq(1).text().trim();
        memoryData.push({ address, instruction });
      });
      successAlertPopup("Saved", "Successfully Saved Changes!", 1500);
      $('#mdEditMemoryForm').modal('hide');
    });
    }
  });

  $('#inpTextFile').on('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      const lines = e.target.result.split('\n').slice(0, 16);
      const memoryData = [];
      const instructionMap = {};

      lines.forEach(line => {
        const [address, instruction] = line.trim().split(/\s+/);
        const is4BitBinary = /^[01]{4}$/.test(address);
        const is8BitBinary = /^[01]{8}$/.test(instruction);

        if (is4BitBinary && is8BitBinary) {
            instructionMap[address] = instruction;
          }
      });

      $('#tmpMemoryTable tbody tr').each(function () {
        const $row = $(this);
        const address = $row.find('td').eq(0).text().trim(); 

        const instruction = instructionMap[address] || '';
        if (instruction == '')  $row.find('td').addClass('invalid-instruction');
        else  $row.find('td').removeClass('invalid-instruction');
        $row.find('td').eq(1).text(instruction);
      });
    };
    reader.readAsText(file);
  });

});
function fnManageOpCodeLabels(opcodeObj) {
  Object.keys(opcodeObj).forEach(opcode => {
    const ocLabelElement = $(`#lbl${opcode}`);
    if (ocLabelElement.length) {
      ocLabelElement.text(opcodeObj[opcode]);
    } else {
    }
  }); 
}
function fnLoadTempMemoryTable(memoryData) {
  const $tableBody = $('#tmpMemoryTable tbody');
  $tableBody.empty(); 
  
  if (memoryData.length > 0) {
    memoryData.forEach(entry => {
      const $row = $(`
        <tr>
          <td>${entry.address}</td>
          <td contenteditable="true" class="editable-instruction">${entry.instruction}</td>
        </tr>
      `);
      $tableBody.append($row);
    });
  } else {
    const $row = $(`
      <tr>
        <td colspan="2" class="text-center fw-normal text-muted">No Record Found!</td>
      </tr>
    `);
    $tableBody.append($row);
  }
}

function fnLoadMemoryTable(memoryData) {
  const $tableBody = $('#memoryTableBody');
  $tableBody.empty(); // 
  
  if (memoryData.length > 0) {
    memoryData.forEach(entry => {
      const $row = $(`
        <tr>
          <td>${entry.address}</td>
          <td>${entry.instruction}</td>
        </tr>
      `);
      $tableBody.append($row);
    });
  } else {
    const $row = $(`
      <tr>
        <td colspan="2" class="text-center fw-normal text-muted">No Record Found!</td>
      </tr>
    `);
    $tableBody.append($row);
  }
}


function fnManageActivation(arrCON, arrDiv, arrDestSource) {
  arrCON.forEach( con => {
    $(`.span-${con}`).addClass('bg-highlight');
    $(`.sim-${con}`).addClass('bg-highlight');
  });
  arrDiv.forEach(div => {
    $(`#inp${div}`).addClass('bg-highlight');
  });
  arrDestSource.forEach(destSource => {
    $(`.arr-${destSource}`).addClass('bg-highlight');
  });

}

//++++++++++++++++MAIN FUNCTION HERE++++++++++++++++
function fnManageCycleExecution() {
  $('#btnPrev').prop('disabled', tCycle <= 0 && pcounter === 0 || isAutoPlay);
  $('.highlightable').removeClass('bg-highlight');

  if (tCycle == 0) { // CYCLE 0

    instruction = memoryData[pcounter].instruction; 
    address = memoryData[pcounter].address; 
    opcode = instruction.substring(0, 4);
    opcodekey =  Object.keys(opcodeObj).filter(k => opcodeObj[k] === opcode).join(', ');
    operandAddress = instruction.substring(4);
    $('#memoryTableBody tr td').removeClass('bg-secondary-selected');
    $('#memoryTableBody tr td').removeClass('bg-selected');
    $('#memoryTableBody tr').eq(pcounter).find('td').addClass('bg-selected');


    objPC.activatePCCON(["ep"]);
    objPC.managePCInput(address);
    objPC.activatePCArrow(["PC-BUS"]);
    objPC.activatePCDiv();
    

    objBUS.activateBUSDiv();
    objBUS.manageBUSInput(address);
    objBUS.activateBUSArrow(["BUS-MAR"]);

    objMAR.activateMARCON(["lm"]);
    objMAR.activateMARDiv();
    objMAR.manageMARInput(address);
    
  } 
  
  if (tCycle == 1) { // CYCLE 1
    
    
    objMAR.activateMARArrow(["MAR-RAM"]);
    
    objRAM.activateRAMCON(["ce"]);
    objRAM.activateRAMDiv();
    objRAM.manageRAMInput(instruction);
    objRAM.activateRAMArrow(["RAM-BUS"]);

    objBUS.activateBUSDiv();
    objBUS.manageBUSInput(instruction);
    objBUS.activateBUSArrow(["BUS-InputReg"]);

    objInputReg.activateInputRegCON(["li"]);
    objInputReg.activateInputRegDiv();
    objInputReg.manageInputRegInput(instruction);

  } 
   if (tCycle == 2) { // CYCLE 2

    
    

    // pcounter = (pcounter + 1) & 0xF;
    pcounter = objPC.counterPC(pcounter);
    pc = convertDecToBi(pcounter,4);
    
    objPC.activatePCCON(["cp"]);
    objPC.activatePCDiv();
    objPC.managePCInput(pc);

  } 
   if (tCycle == 3) { // CYCLE 3

    
    

    objCU.manageCUInput(opcode);
    objCU.activateCUDiv();
    
    newAddressInstruction = memoryData.find(item => item.address === operandAddress);
    if(opcode == opcodeObj['LDA'] || opcode == opcodeObj['ADD'] || opcode == opcodeObj['SUB']) {
      $('#memoryTableBody tr td').removeClass('bg-secondary-selected');
      $("#memoryTableBody tr").each(function(index) {
        let addressValue = $(this).find("td").eq(0).text().trim();
        if (addressValue === newAddressInstruction.address) {
          $(this).find('td').addClass("bg-secondary-selected");
          // return false;
        }
      });
    }

    const isOpCodeExist = Object.values(opcodeObj).includes(opcode.toString());
    if (!isOpCodeExist) {
      warningAlertPopup("Warning", `Opcdode ${opcode} not set! Skip Instruction`);
      return;
    }

    if (opcode == opcodeObj['LDA']) { // CYCLE 3 - LDA


      objMAR.manageMARInput(newAddressInstruction.address);
      objMAR.activateMARCON(["lm"]);
      objMAR.activateMARDiv();

      objIR.activateIRCON(["ei"]);
      objIR.activateIRArrow(["InputReg-CU","InputReg-BUS"]);


      objBUS.manageBUSInput(newAddressInstruction.address);
      objIR.activateIRArrow(["BUS-MAR"]);
      objBUS.activateBUSDiv();

      accumBin = newAddressInstruction.instruction;
      accumDec = convertBiToDec(accumBin);

    } 
    if (opcode == opcodeObj['ADD']) { // CYCLE 3 - ADD

      
      bRegBin = newAddressInstruction.instruction;
      bRegDec = convertBiToDec(bRegBin);
      
      objMAR.manageMARInput(newAddressInstruction.address);
      objMAR.activateMARCON(["lm"]);
      objMAR.activateMARDiv();

      objIR.activateIRCON(["ei"]);
      objIR.activateIRArrow(["IR-CU", "IR-BUS"]);

      objBUS.manageBUSInput(newAddressInstruction.address);
      objIR.activateIRArrow(["BUS-MAR"]);
      objBUS.activateBUSDiv();

    } 
    if (opcode == opcodeObj['SUB']) { // CYCLE 3 - SUB

      bRegBin = newAddressInstruction.instruction;
      bRegDec = convertBiToDec(bRegBin);
      
      objMAR.manageMARInput(newAddressInstruction.address);
      objMAR.activateMARCON(["lm"]);
      objMAR.activateMARDiv();

      objIR.activateIRCON(["ei"]);
      objIR.activateIRArrow(["InputReg-CU","InputReg-BUS"]);

      objBUS.manageBUSInput(newAddressInstruction.address);
      objIR.activateIRArrow(["BUS-MAR"]);
      objBUS.activateBUSDiv();

    }
    if (opcode == opcodeObj['OUT']) { // CYCLE 3 - OUT

      objIR.activateIRArrow(["InputReg-CU"]);
      objAx.activateAxCON(["ea"]);
      objAx.activateAxDiv();
      objAx.activateAxArrow(["Ax-BUS"]);

      objBUS.activateBUSArrow(["BUS-Out"]);
      objBUS.manageBUSInput(accumBin);
      objBUS.activateBUSDiv();

      objOut.activateOutCON(["lo"]);
      objOut.manageOutInput(accumBin);
      objOut.activateOutDiv();

      setTimeout(() => {
        objDisp.activateDispDiv();
        objDisp.manageDispInput(accumBin);
      }, 500);

    }
    if (opcode == opcodeObj['HLT']) { // CYCLE 3 - HLT

      objIR.activateIRArrow(["InputReg-CU"]);
      isHalted = true;
      $("#btnNext").attr('disabled', 'disabled');
      warningTimerAlertPopup("Warning", `Program Halted!`, 3000);

    } 

  } else if (tCycle == 4) { // CYCLE 4

    
    if (opcode == opcodeObj['LDA']) {  // CYCLE 4 - LDA
      
      objMAR.activateMARArrow(["MAR-RAM"]);
      
      objRAM.manageRAMInput(newAddressInstruction.instruction);
      objRAM.activateRAMArrow(["RAM-BUS"]);
      objRAM.activateRAMDiv();
      objRAM.activateRAMCON(["ce"]);

      
      objBUS.manageBUSInput(accumBin);
      objBUS.activateBUSArrow(["BUS-Ax"]);
      objBUS.activateBUSDiv();

      objAx.manageAxInput(accumBin);
      objAx.activateAxCON(["la"]);
      objAx.activateAxDiv();

    } 
     if (opcode == opcodeObj['ADD']) {  // CYCLE 4 - ADD

      objMAR.activateMARArrow(["MAR-RAM"]);
      
      objRAM.manageRAMInput(newAddressInstruction.instruction);
      objRAM.activateRAMArrow(["RAM-BUS"]);
      objRAM.activateRAMDiv();
      objRAM.activateRAMCON(["ce"]);

      
      objBUS.manageBUSInput(bRegBin);
      objBUS.activateBUSArrow(["BUS-Bx"]);
      objBUS.activateBUSDiv();

      objBx.manageBxInput(bRegBin);
      objBx.activateBxCON(["lb"]);
      objBx.activateBxDiv();

      accumDec += bRegDec;
      accumBin = convertDecToBi(accumDec, 8);

    } 
     if (opcode == opcodeObj['SUB']) {  // CYCLE 4 - SUB
      objMAR.activateMARArrow(["MAR-RAM"]);
      
      objRAM.manageRAMInput(newAddressInstruction.instruction);
      objRAM.activateRAMArrow(["RAM-BUS"]);
      objRAM.activateRAMDiv();
      objRAM.activateRAMCON(["ce"]);

      
      objBUS.manageBUSInput(bRegBin);
      objBUS.activateBUSArrow(["BUS-Bx"]);
      objBUS.activateBUSDiv();

      objBx.manageBxInput(bRegBin);
      objBx.activateBxCON(["lb"]);
      objBx.activateBxDiv();

      accumDec -= bRegDec;
      accumBin = convertDecToBi(accumDec, 8);

    } 
     if (opcode == opcodeObj['OUT']) {  // CYCLE 4 - OUT
      $("#lblSignal").text("NoOp - T4");
      //NoOp
      // return;
    } 
     if (opcode == opcodeObj['HLT']) {  // CYCLE 4 - HLT
      // return;
    } 

  } 
   if (tCycle == 5) { // CYCLE 5
 
    if (opcode == opcodeObj['LDA']) {  // CYCLE 5 - LDA
      $("#lblSignal").text("NoOp - T5");
      //NoOp
      // return;
    }  if (opcode == opcodeObj['ADD']) {  // CYCLE 5 - ADD
      
      objAx.manageAxInput(accumBin);
      objAx.activateAxArrow(["Ax-ALU"]);
      objAx.activateAxCON(["la"]);
      objAx.activateAxDiv();

      objBx.activateBxArrow(["Bx-ALU"]);

      objALU.activateALUCON(["eu"]);
      objALU.activateALUDiv();
      objALU.manageALUInput(accumBin);
      objALU.activateALUArrow(["ALU-BUS"]);

      objBUS.activateBUSDiv();
      objBUS.activateBUSArrow(["BUS-Ax"]);
      objBUS.manageBUSInput(accumBin);

    }  if (opcode == opcodeObj['SUB']) {  // CYCLE 5 - SUB
      
      objAx.activateAxCON(["la"]);
      objAx.activateAxDiv();
      objAx.manageAxInput(accumBin);
      objAx.activateAxArrow(["Ax-ALU"]);

      
      objBx.activateBxArrow(["Bx-ALU"]);

      objALU.activateALUCON(["eu"]);
      objALU.activateALUCON(["su"]);
      objALU.activateALUDiv();
      objALU.manageALUInput(accumBin);
      objALU.activateALUArrow(["ALU-BUS"]);

      objBUS.activateBUSDiv();
      objBUS.manageBUSInput(accumBin);
      objBUS.activateBUSArrow(["BUS-Ax"]);

    }  if (opcode == opcodeObj['OUT']) {  // CYCLE 5 - OUT
        $("#lblSignal").text("NoOp - T5");
      // return;
    }  if (opcode == opcodeObj['HLT']) {  // CYCLE 5 - HLT
      return;
    } 

  }
}

// Buttons Onclick Executions Here!

function fnExecuteInstruction(opcode, operandAddress) {
   if (opcode == opcodeObj['ADD']) {
      bRegBin = newAddressInstruction.instruction;
      bRegDec = convertBiToDec(bRegBin);
  } 
}

function fnExecutePrevious() {
  if (fnHasMemoryData()) {
    pcounter = tCycle == 2 ? pcounter - 1 : pcounter;
    tCycle = tCycle === -1 ? -1 : tCycle - 1;
    var ts = `T${tCycle}`;
    $("#lblSignal").text(ts);
    fnManageCycleExecution(true);
    if (typeof updateSquareBox === 'function') {
      setTimeout(updateSquareBox, 50);
    }
  } else {
    $("#lblSignal").addClass("d-none");
    errorAlertPopup("Error", "No Data in Memory");
  }
}

// Execute next timing cycle (T0-T5)
function fnExecuteNext() {
  if (fnHasMemoryData()) {
    $("#btnReset").prop('disabled', false);
    // Cycle through T0-T5, reset to T0 after T5
    tCycle = tCycle === 5 ? 0 : tCycle + 1;
    var ts = `T${tCycle}`;
    $("#lblSignal").text(ts);
    fnManageCycleExecution();
    $("#btnAuto, #btnStop").prop('disabled', isHalted);
    if (typeof updateSquareBox === 'function') {
      setTimeout(updateSquareBox, 50);
    }
  } else {
    $("#lblSignal").text("NoOp");
    errorAlertPopup("Error", "No Data in Memory");
  }
}

// Execute automatic cycle playback
function fnExecuteAutoPlay() {
  isStopped = false;
  // Disable manual controls during auto play
  $("#btnAuto, #btnNext, #btnPrev, #btnReset").prop('disabled', true);
  $("#btnStop").prop('disabled', false);
  $("#btnAuto").addClass('bg-highlight');
  if (fnHasMemoryData()) {
    isAutoPlay = true;
    $("#lblSignal").removeClass("d-none");

    function executeCycle() {
      if (isHalted || isStopped) {
          isAutoPlay = false;
          $("#btnAuto").removeClass('bg-highlight');
          isStopped ? $("#btnStop").prop('disabled', true) : $("#btnAuto, #btnStop").prop('disabled', true);
          $("#btnPrev, #btnReset").prop('disabled', false);
          return;
      }
      tCycle = tCycle === 5 ? 0 : tCycle + 1;
      var ts = `T${tCycle}`;
      $("#lblSignal").text(ts);

      fnManageCycleExecution();
      if (typeof updateSquareBox === 'function') {
        setTimeout(updateSquareBox, 50);
      }
      setTimeout(executeCycle, 1000); 
    }

    executeCycle(); 

  } else {
    $("#lblSignal").addClass("d-none");
    errorAlertPopup("Error", "No Data in Memory");
  }
}

function fnExecuteStop() {
  isStopped = true;
  $('#btnNext, #btnAuto').prop('disabled', false);
}
// Reset simulator to initial state
function fnExecuteReset() {
  $("#lblSignal").text("NoOp");
  // Reset button states
  $('#btnNext, #btnAuto').prop('disabled', false);
  $('#btnStop, #btnReset').prop('disabled', true);
  // Clear all highlighting
  $('.highlightable').removeClass('bg-highlight');
  // Clear control signal highlights
  $('.span-cp, .span-ep, .span-lm, .span-ce, .span-li, .span-ei, .span-la, .span-ea, .span-su, .span-eu, .span-lb, .span-lo').removeClass('bg-highlight');
  $('#memoryTableBody tr td').removeClass('bg-selected');
  $('#memoryTableBody tr td').removeClass('bg-secondary-selected');
  
  // Only reset inputs that actually exist in the modern UI
  let arrInputs = ["PC","MAR","RAM","InputReg","CU","BUS","Ax","ALU","Bx","Out","Disp"]
  arrInputs.forEach(input => {
    const el = $(`#inp${input}`)[0];
    if (el) {
      $(`#inp${input}`).val(el.defaultValue);
    }
  });

  tCycle = -1; pcounter = 0; pc = ""; accumBin = ""; accumDec = 0;
  bRegBin = ""; bRegDec = "";
  isHalted = false; isAutoPlay = false; isStopped = true; // stop autoplay immediately
  $("#btnAuto").removeClass('bg-highlight');
  
  if (typeof updateSquareBox === 'function') {
    setTimeout(updateSquareBox, 50);
  }
  
  memory = new Array(16); dataMemory = new Array(16); addressArray = new Array(16);

  instruction = "";  opcode = "";opcodekey = ""; address = ""; operandAddress = "";

  arrCON = []; arrDIV = []; arrDestSource = [];
  // console.clear(); // avoid clearing console in production
}
//SOME VALIDATIONS HERE 

function fnManageSelection(selection, currentText, $this) {
  let selectedTextLength = 0;
  if (selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    if ($this[0].contains(range.commonAncestorContainer)) {
      selectedTextLength = range.toString().length;
    }
  }
  const newLength = currentText.length - selectedTextLength + 1;
  return newLength;
}


function fnHasMemoryData() {
  const $tableBody = $('#memoryTableBody');
  const $rows = $tableBody.find('tr');
  if ($rows.length === 0 ||  ($rows.length === 1 && $rows.first().text().includes("No Record Found"))) {
    return false;
  } else {
    return true;
  }
}

function validateMemoryTable() {
  let allValid = true;
  let foundNonEmpty = false; 

  const rows = $('#tmpMemoryTable tbody tr').get();

  for (let i = rows.length - 1; i >= 0; i--) {
    const $instructionCell = $(rows[i]).find('.editable-instruction');
    const val = $instructionCell.text().trim();

    if (val !== "") {
      foundNonEmpty = true; 
    }

    if (foundNonEmpty) {
      const isValid = /^[01]{8}$/.test(val); 
      if (!isValid) {
        $instructionCell.addClass('invalid-instruction');
        allValid = false;
      } else {
        $instructionCell.removeClass('invalid-instruction');
      }
    } else {
      $instructionCell.removeClass('invalid-instruction');
    }
  }

  return allValid;
}

//CONVERTIONS
function convertBiToDec(binary) {
  if(binary == "")
    return parseInt("0", 2);
  else 
    return parseInt(binary, 2);
}

function convertDecToBi(decimal, pad = 4) {
  return decimal.toString(2).padStart(pad, '0'); 
}


// ############### ALERTS ONLY ############### //
function confirmSubmission(title, body, callback) {
  Swal.fire({
      title: title || 'Confirm Submission',
      text: body || 'Are you sure you want to save changes?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      position: 'top',
      customClass: {
          popup: 'fs-14',
          icon: 'custom-icon-color'
      }
  }).then((result) => {
      if (!result.isConfirmed) {
          return;
      } 

      if (callback && typeof callback === 'function') {
          callback();
      }
  });
}

function successAlertPopup(title, text, timer) {
  alert(text);
}

function errorAlertPopup(title, text) {
  alert(text);
}


function warningAlertPopup(title, text) {
  alert(text);
}
function warningTimerAlertPopup(title, text, timer) {
  Swal.fire({
    title: title,
    text: text,
    icon: 'warning',
    timer: timer,
    showConfirmButton: false,
    position: 'top',
    customClass: {
      popup: 'fs-14',
      icon: 'custom-icon-color'
    }
  });
}