import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonHeader,
  IonButtons,
  IonTitle,
  IonToolbar,
  IonBackButton,
} from '@ionic/angular/standalone';

import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { ContactUsService } from 'src/core/services/contact-us/contact-us-service';
import { CartBarComponent } from 'src/app/components/cart-bar/cart-bar.component';

@Component({
  selector: 'app-contact-us',
  templateUrl: './contact-us.page.html',
  styleUrls: ['./contact-us.page.scss'],
  standalone: true,
  imports: [
    IonBackButton,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonHeader,
    CommonModule,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    CartBarComponent,
  ],
})
export class ContactUsPage {
  private readonly _ContactUsService = inject(ContactUsService);
  private readonly _ToastrService = inject(ToastrService);
  private readonly _FormBuilder = inject(FormBuilder);

  isSubmitting = signal(false);

  contactUsForm: FormGroup = this._FormBuilder.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone_number: ['', [Validators.required]],
    text: ['', [Validators.required]],
  });

  // Refresh
  handleRefresh(event: any): void {
    this.contactUsForm.reset();
    event?.target?.complete();
  }

  // Submit Contact Us
  submitContactUs(): void {
    if (this.isSubmitting()) return;

    if (this.contactUsForm.invalid) {
      this.contactUsForm.markAllAsTouched();

      this._ToastrService.warning(
        'Please fill in all required fields correctly.',
        'Invalid Form'
      );

      return;
    }

    const formValue = this.contactUsForm.getRawValue();

    const data = {
      name: formValue.name.trim(),
      email: formValue.email.trim(),
      phone_number: formValue.phone_number.trim(),
      text: formValue.text.trim(),
    };

    // Prevent empty spaces
    if (!data.name || !data.email || !data.phone_number || !data.text) {
      this.contactUsForm.markAllAsTouched();

      this._ToastrService.warning(
        'Please do not leave any field empty.',
        'Invalid Form'
      );

      return;
    }

    this.isSubmitting.set(true);

    this._ContactUsService
      .contactUs(data)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this._ToastrService.success(
            'Your message has been sent successfully. We will get back to you soon.',
            'Message Sent'
          );

          this.contactUsForm.reset();
        },

        error: (err) => {
          console.error('Contact Us Error:', err);

          this._ToastrService.error(
            'Unable to send your message right now. Please try again later.',
            'Sending Failed'
          );
        },
      });
  }
}
