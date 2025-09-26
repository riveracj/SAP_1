// Program Counter Class - Manages PC operations and highlighting
class ProgramCounterClass {
  constructor(value) {
    this.value = value;
  }
  
  // Increment program counter with 4-bit wrap-around
  counterPC(pcounter){
    return (pcounter + 1) & 0xF;
  }

  // Activate control signals for PC
  activatePCCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  
  // Highlight PC component
  activatePCDiv() {
    $(`#inpPC`).addClass('bg-highlight');
  }
  
  // Highlight data flow arrows for PC
  activatePCArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  managePCInput(value) {
    this.value = value;
    $("#inpPC").val(value);
  }
}

class MemoryAddressRegisterClass {
  constructor(value) {
    this.value = value;
  }

  activateMARCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateMARDiv() {
    $(`#inpMAR`).addClass('bg-highlight');
  }
  activateMARArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageMARInput(value) {
    this.value = value;
    $("#inpMAR").val(value);
  }
}

class MemoryClass {
  constructor(value) {
    this.value = value;
  }

  activateROMCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateROMDiv() {
    $(`#inpROM`).addClass('bg-highlight');
  }
  activateROMArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageROMInput(value) {
    this.value = value;
    $("#inpROM").val(value);
  }
}

class InstructionRegisterClass {
  constructor(value) {
    this.value = value;
  }

  activateIRCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateIRDiv() {
    $(`#inpIR`).addClass('bg-highlight');
  }
  activateIRArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
      // Placeholder for future logic when destination is CU
      if (arrDest[1] === 'CU') {
        // no-op
      }
    });
  }

  manageIRInput(value) {
    this.value = value;
    $("#inpIR").val(value);
  }
}

class ControlUnitClass {
  constructor(value) {
    this.value = value;
  }

  activateCUCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateCUDiv() {
    $(`#inpCU`).addClass('bg-highlight');
  }
  activateCUArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageCUInput(value) {
    this.value = value;
    $("#inpCU").val(value);
  }
}

class RAMClass {
  constructor(value) {
    this.value = value;
  }

  activateRAMCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateRAMDiv() {
    $(`#inpRAM`).addClass('bg-highlight');
  }
  activateRAMArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageRAMInput(value) {
    this.value = value;
    $("#inpRAM").val(value);
  }
}

class InputRegisterClass {
  constructor(value) {
    this.value = value;
  }

  activateInputRegCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateInputRegDiv() {
    $(`#inpInputReg`).addClass('bg-highlight');
  }
  activateInputRegArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
      // Placeholder for future logic when destination is CU
      if (arrDest[1] === 'CU') {
        // no-op
      }
    });
  }

  manageInputRegInput(value) {
    this.value = value;
    $("#inpInputReg").val(value);
  }
}

class BUSClass {
  constructor(value) {
    this.value = value;
  }

  activateBUSCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateBUSDiv(BUS) {
    const $bus = $(`#inpBUS`);
    $bus.addClass('bg-highlight pulse-highlight');
    setTimeout(() => { $bus.removeClass('pulse-highlight'); }, 1000);
  }
  activateBUSArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      const $arrow = $(`.arr-${destSource}`);
      $arrow.addClass('bg-highlight pulse-highlight');
      setTimeout(() => { $arrow.removeClass('pulse-highlight'); }, 1000);
      let arrDest = destSource.split('-');
    });
  }

  manageBUSInput(value) {
    this.value = value;
    $("#inpBUS").val(value);
  }
}

class ARegisterClass {
  constructor(value) {
    this.value = value;
  }

  activateAxCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateAxDiv() {
    $(`#inpAx`).addClass('bg-highlight');
  }
  activateAxArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageAxInput(value) {
    this.value = value;
    $("#inpAx").val(value);
  }
}

class ArithmeticLogicalUnitClass {
  constructor(value) {
    this.value = value;
  }

  activateALUCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateALUDiv() {
    $(`#inpALU`).addClass('bg-highlight');
  }
  activateALUArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageALUInput(value) {
    this.value = value;
    $("#inpALU").val(value);
  }
}

class BRegisterClass {
  constructor(value) {
    this.value = value;
  }

  activateBxCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateBxDiv() {
    $(`#inpBx`).addClass('bg-highlight');
  }
  activateBxArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageBxInput(value) {
    this.value = value;
    $("#inpBx").val(value);
  }
}

class OutputRegisterClass {
  constructor(value) {
    this.value = value;
  }

  activateOutCON(arrCON) {
    arrCON.forEach( con => {
      $(`.span-${con}`).addClass('bg-highlight');
      $(`.sim-${con}`).addClass('bg-highlight');
    });
  }
  activateOutDiv() {
    $(`#inpOut`).addClass('bg-highlight');
  }
  activateOutArrow(arrDestSource) {
    arrDestSource.forEach(destSource => {
      $(`.arr-${destSource}`).addClass('bg-highlight');
      let arrDest = destSource.split('-');
    });
  }

  manageOutInput(value) {
    this.value = value;
    $("#inpOut").val(value);
  }
}

class BinaryDisplayClass {
  constructor(value) {
    this.value = value;
  }

  activateDispDiv() {
    $(`#inpDisp`).addClass('bg-highlight');
  }

  manageDispInput(value) {
    this.value = value;
    $("#inpDisp").val(value);
  }
}
