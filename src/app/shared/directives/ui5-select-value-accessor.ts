import { Directive, ElementRef, forwardRef, HostListener } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: 'ui5-select[formControlName],ui5-select[ngModel]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Ui5SelectValueAccessorDirective),
      multi: true,
    },
  ],
  standalone: true,
})
export class Ui5SelectValueAccessorDirective implements ControlValueAccessor {
  private onChange = (value: any) => {};
  private onTouched = () => {};
  constructor(private el: ElementRef) {}
  @HostListener('change', ['$event.target']) handleChange(target: any) {
    this.onChange(target.value);
  }
  @HostListener('blur') handleBlur() {
    this.onTouched();
  }
  writeValue(value: any): void {
    this.el.nativeElement.value = value;
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
}
